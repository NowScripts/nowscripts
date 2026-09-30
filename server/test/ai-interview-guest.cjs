// Isolated local test database. Does not load .env, start the app, or call Gemini.
require('ts-node').register({ transpileOnly: true });
const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { guestDevelopmentEnabled, localGuestAllowed } = require('../src/middlewares/aiInterviewAccess');
const { InterviewBank, InterviewSession, InterviewGuest } = require('../src/models/AIInterview');
const aiRoutes = require('../src/routes/aiRoutes').default;

test('guest configuration fails closed, including production and unspecified environments', () => {
  for (const environment of [{}, { AI_INTERVIEW_LOCAL_GUEST: 'true' },
    { NODE_ENV: 'development' }, { NODE_ENV: 'production', DEV: 'true', AI_INTERVIEW_LOCAL_GUEST: 'true' },
    { NODE_ENV: 'development', DEV: 'false', AI_INTERVIEW_LOCAL_GUEST: 'true' },
    { NODE_ENV: 'development', DEV: '0', AI_INTERVIEW_LOCAL_GUEST: 'true' }]) assert.equal(guestDevelopmentEnabled(environment), false);
  assert.equal(guestDevelopmentEnabled({ NODE_ENV: 'development', AI_INTERVIEW_LOCAL_GUEST: 'true' }), true);
});

test('guest APIs enforce temporary ownership, real content and scoped authentication', { timeout: 120000 }, async () => {
  const names = ['NODE_ENV', 'DEV', 'AI_INTERVIEW_LOCAL_GUEST', 'GEMINI_API_KEY', 'AI_INTERVIEW_MODEL'];
  const previous = Object.fromEntries(names.map(name => [name, process.env[name]]));
  const mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
  let server;
  try {
    process.env.NODE_ENV = 'development'; process.env.DEV = 'true';
    delete process.env.AI_INTERVIEW_LOCAL_GUEST;
    delete process.env.GEMINI_API_KEY; delete process.env.AI_INTERVIEW_MODEL;
    await mongoose.connect(mongo.getUri('ai_interview_guest_test'));
    await Promise.all([InterviewBank.init(), InterviewSession.init(), InterviewGuest.init()]);
    const app = express(); app.use(express.json()); app.use('/api/ai', aiRoutes);
    server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
    const origin = `http://127.0.0.1:${server.address().port}`;
    async function request(path, token, body, method = body ? 'POST' : 'GET', extra = {}) {
      const response = await fetch(origin + '/api/ai' + path, { method,
        headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Interview-Guest': token } : {}), ...extra },
        body: body ? JSON.stringify(body) : undefined });
      return { status: response.status, data: await response.json() };
    }
    assert.equal((await request('/interview/access')).data.localGuestEnabled, false);
    assert.equal((await request('/interview/guest', null, {})).status, 403);
    assert.equal((await request('/interview/catalog')).status, 401);
    process.env.AI_INTERVIEW_LOCAL_GUEST = 'true';
    assert.equal((await request('/interview/access')).data.localGuestEnabled, true);
    assert.equal((await request('/interview/guest', null, {}, 'POST', { Origin: 'https://untrusted.example' })).status, 403);
    assert.equal((await request('/interview/guest', null, {}, 'POST', { 'X-Forwarded-For': '127.0.0.1' })).status, 403);
    assert.equal(localGuestAllowed({ socket: { remoteAddress: '192.168.1.20' }, headers: { host: 'localhost' } }), false);
    const a = (await request('/interview/guest', null, {})).data;
    const b = (await request('/interview/guest', null, {})).data;
    assert.match(a.token, /^[a-f0-9]{64}$/); assert.notEqual(a.token, b.token);
    assert.equal(await InterviewGuest.countDocuments(), 2);
    assert.equal(await InterviewGuest.exists({ tokenHash: a.token }), null);
    assert.equal((await request('/interview/catalog', 'f'.repeat(64))).status, 401);
    assert.equal((await request('/interview/catalog', a.token, null, 'GET', { Authorization: 'Bearer invalid' })).status, 401);
    const catalog = (await request('/interview/catalog', a.token)).data;
    assert.equal(catalog.evaluatorReady, false); assert.ok(catalog.modules.every(m => m.difficulties.length === 0));
    const config = { moduleId: 'csa-certification', duration: 10, difficulty: 'Beginner', requestId: 'guest-request-123456' };
    assert.equal((await request('/interview/sessions', a.token, config)).status, 409);
    // Test-only content; never seeds the application database.
    await InterviewBank.create({ questionId: 'guest-fixture', version: 'v1', moduleId: config.moduleId, topic: 'test', difficulty: config.difficulty,
      question: 'Synthetic test question', referenceAnswer: 'Synthetic test reference', requiredPoints: ['test'], estimatedSeconds: 120, status: 'published' });
    let s = (await request('/interview/sessions', a.token, config)).data;
    const another = (await request('/interview/sessions', b.token, config)).data;
    assert.notEqual(s.id, another.id);
    const persisted = await InterviewSession.findById(s.id);
    assert.match(persisted.userId, /^interview-guest:/);
    assert.equal(+persisted.guestExpiresAt, Date.parse(a.expiresAt));
    assert.deepEqual((await request('/interview/sessions', b.token)).data.sessions.map(s => s.id), [another.id]);
    assert.equal((await request(`/interview/sessions/${s.id}`, b.token)).status, 404);
    for (const action of ['start', 'cancel', 'answers', 'finish', 'report']) {
      assert.equal((await request(`/interview/sessions/${s.id}/${action}`, b.token, {})).status, 404);
    }
    assert.equal((await request(`/interview/sessions/${s.id}/draft`, b.token, { questionId: 'guest-fixture', text: 'x' }, 'PUT')).status, 404);
    s = (await request(`/interview/sessions/${s.id}/start`, a.token, {})).data;
    assert.equal(s.status, 'in_progress');
    await request(`/interview/sessions/${s.id}/answers`, a.token, { questionId: 'guest-fixture', text: 'Synthetic answer', skipped: false });
    await request(`/interview/sessions/${s.id}/finish`, a.token, {});
    assert.equal((await request(`/interview/sessions/${s.id}/report`, a.token, {})).status, 503);
    const failed = (await request(`/interview/sessions/${s.id}`, a.token)).data;
    assert.equal(failed.status, 'finalizing'); assert.equal(failed.feedback.length, 0);
    assert.equal((await request('/interview/bank', a.token)).status, 401);
    assert.equal((await request('/interview/bank', a.token, {})).status, 401);
    assert.equal((await request('/interview/bank/111111111111111111111111/publish', a.token, { reviewed: true })).status, 401);
    for (const path of ['/chat', '/roadmap/generate', '/summarize-url']) assert.equal((await request(path, a.token, {})).status, 401);
    assert.equal((await request('/chat/history', a.token)).status, 401);
    process.env.NODE_ENV = 'production';
    assert.equal((await request('/interview/access')).data.localGuestEnabled, false);
    assert.equal((await request('/interview/guest', null, {})).status, 403);
    assert.equal((await request('/interview/sessions', a.token)).status, 401);
    process.env.NODE_ENV = 'development';
    delete process.env.AI_INTERVIEW_LOCAL_GUEST;
    assert.equal((await request('/interview/sessions', a.token)).status, 401);
    process.env.AI_INTERVIEW_LOCAL_GUEST = 'true';
    await InterviewGuest.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    assert.equal((await request('/interview/sessions', a.token)).status, 401);
    assert.ok(InterviewSession.schema.indexes().some(([keys, options]) => keys.guestExpiresAt && options.expireAfterSeconds === 0));
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect(); await mongo.stop();
    for (const name of names) { if (previous[name] === undefined) delete process.env[name]; else process.env[name] = previous[name]; }
  }
});

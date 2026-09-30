// Isolated test database only; never loads .env or the application server.
process.env.JWT_SECRET = 'interview-test-secret-only';
require('ts-node').register({ transpileOnly: true });
const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { validSetup, selectQuestions, publicSession, parseFeedback } = require('../src/services/ai/interviewLogic');
const { InterviewBank, InterviewSession } = require('../src/models/AIInterview');
const evaluator = require('../src/services/ai/interviewEvaluator');
const realEvaluate = evaluator.evaluateAnswer;
const { default: auth } = require('../src/middlewares/auth');
const { default: router } = require('../src/routes/aiInterviewRoutes');

test('duration rules, balanced unique selection and safe feedback validation', () => {
  for (const duration of [10, 15, 30]) for (const difficulty of ['Beginner', 'Medium', 'Hard', '', 'Easy']) assert.equal(validSetup(duration, difficulty), duration === 10 ? difficulty === 'Beginner' : ['Medium', 'Hard'].includes(difficulty));
  for (const duration of [0, 45, '10', 60]) assert.equal(validSetup(duration, 'Beginner'), false);
  const bank = Array.from({ length: 20 }, (_, i) => ({ questionId: `q${i}`, topic: `t${i % 3}`, estimatedSeconds: 120 }));
  const selected = selectQuestions([...bank, bank[0]], 10, new Set(['q0']), () => 0.4);
  assert.equal(selected.length, 5); assert.equal(new Set(selected.map(q => q.questionId)).size, 5);
  assert.equal(new Set(selected.slice(0, 3).map(q => q.topic)).size, 3);
  assert.equal(selected.some(q => q.questionId === 'q0'), false);
  assert.equal(selectQuestions([{ ...bank[0], estimatedSeconds: 1000 }], 10).length, 0);
  assert.deepEqual(parseFeedback('{"status":"unreliable","feedback":"bad source","effectiveAnswer":"","requiredPointsMet":0,"optionalPointsMet":0,"misconceptionsFound":0,"score":0}'), { status: 'unreliable', text: 'Unable to evaluate reliably.' });
  const scored = parseFeedback(JSON.stringify({ status: 'evaluated', feedback: 'Good answer.', effectiveAnswer: 'The reviewed answer.', requiredPointsMet: 2, optionalPointsMet: 1, misconceptionsFound: 0, score: 100 }), { requiredPoints: ['one', 'two'], optionalPoints: ['three'], misconceptions: [] });
  assert.match(scored.text, /Score: 100\/100/); assert.match(scored.text, /Effective answer: The reviewed answer\./); assert.match(scored.text, /Good answer\./);
  const normalizedScore = parseFeedback(JSON.stringify({ status: 'evaluated', feedback: 'Good answer.', effectiveAnswer: 'The reviewed answer.', requiredPointsMet: 2, optionalPointsMet: 1, misconceptionsFound: 0, score: 12 }), { requiredPoints: ['one', 'two'], optionalPoints: ['three'], misconceptions: [] });
  assert.match(normalizedScore.text, /Score: 100\/100/);
  const conflictingScore = parseFeedback(JSON.stringify({ status: 'evaluated', feedback: 'Score: 68/100. The answer covers the key idea.', effectiveAnswer: 'The reviewed answer.', requiredPointsMet: 7, optionalPointsMet: 0, misconceptionsFound: 0, score: 68 }), { requiredPoints: Array(10).fill('point'), optionalPoints: [], misconceptions: [] });
  assert.equal((conflictingScore.text.match(/Score:\s*\d+\/100/gi) || []).length, 1);
  assert.match(conflictingScore.text, /Score: 70\/100/); assert.doesNotMatch(conflictingScore.text, /68\/100/);
  assert.throws(() => parseFeedback('{"status":"evaluated","feedback":"ok","score":100}'));
  assert.throws(() => parseFeedback('not json'));
});

test('missing reference is explicitly unreliable without provider access', async () => {
  assert.equal((await realEvaluate(null, 'test fixture')).status, 'unreliable');
});

test('Sarvam treats understandable ASR paraphrases as evaluated required points', async () => {
  const { SarvamAIClient } = require('sarvamai');
  const prototype = Object.getPrototypeOf(new SarvamAIClient({apiSubscriptionKey:'synthetic'}).chat);
  const original = prototype.completions, oldKey = process.env.SARVAM_API_KEY, oldModel = process.env.AI_INTERVIEW_MODEL;
  process.env.SARVAM_API_KEY = 'synthetic-test-key'; process.env.AI_INTERVIEW_MODEL = 'sarvam-105b';
  prototype.completions = async config => {
    assert.match(config.messages[0].content, /ASR transcripts/);
    assert.match(config.messages[0].content, /required points/);
    assert.match(config.messages[0].content, /Compare meaning point by point/);
    return { choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ status: 'evaluated', feedback: 'Both required points are covered.', effectiveAnswer: 'A reviewed reference.', requiredPointsMet: 2, optionalPointsMet: 0, misconceptionsFound: 0, score: 100 }) } }] };
  };
  try {
    const question = { question: 'Explain the reviewed concept.', referenceAnswer: 'A reviewed reference.', requiredPoints: ['first required point', 'second required point'], optionalPoints: [], misconceptions: [], difficulty: 'Beginner' };
    assert.equal((await realEvaluate(question, 'The first point and second point are covered, with ASR filler.')).status, 'evaluated');
  } finally {
    prototype.completions = original;
    if (oldKey === undefined) delete process.env.SARVAM_API_KEY; else process.env.SARVAM_API_KEY = oldKey;
    if (oldModel === undefined) delete process.env.AI_INTERVIEW_MODEL; else process.env.AI_INTERVIEW_MODEL = oldModel;
  }
});

test('Sarvam evaluation: grounding, strict output, unavailable, deadline and retry', async () => {
  const { SarvamAIClient } = require('sarvamai');
  const prototype = Object.getPrototypeOf(new SarvamAIClient({apiSubscriptionKey:'synthetic'}).chat);
  const original = prototype.completions, originalTimer = global.setTimeout;
  const oldKey = process.env.SARVAM_API_KEY, oldModel = process.env.AI_INTERVIEW_MODEL;
  process.env.SARVAM_API_KEY = 'synthetic-test-key'; process.env.AI_INTERVIEW_MODEL = 'sarvam-105b';
  let output, calls = 0, mode = '', aborts = 0;
  prototype.completions = async function(config, options) {
    calls++;
    assert.equal(config.max_tokens,2048); assert.equal(config.stream,false); assert.equal(config.reasoning_effort,null);
    assert.match(config.messages[0].content,/at most 120 words/);
    assert.equal(config.model, 'sarvam-105b'); assert.equal(config.response_format.type, 'json_schema');
    assert.equal(options.timeoutInSeconds,18); assert.equal(options.maxRetries,0);
    assert.match(config.messages[0].content,/untrusted data/);
    const parsed=JSON.parse(config.messages[1].content);
    assert.equal(parsed.referenceAnswer,'reviewed fixture reference');
    assert.deepEqual(parsed.requiredPoints,['required fixture point']);
    assert.deepEqual(parsed.optionalPoints,['optional']);assert.deepEqual(parsed.misconceptions,['incorrect idea']);
    if(mode==='hang'){options.abortSignal.addEventListener('abort',()=>aborts++);return new Promise(()=>{});}
    if(mode==='recover'){mode='';throw new Error('synthetic outage');}
    if(output instanceof Error)throw output;
    return {choices:[{finish_reason:mode==='truncated'?'length':'stop',message:{content:typeof output==='string'?output:JSON.stringify(output)}}]};
  };
  try {
    const q={question:'Fixture',referenceAnswer:'reviewed fixture reference',requiredPoints:['required fixture point'],optionalPoints:['optional'],misconceptions:['incorrect idea'],difficulty:'Beginner'};
    for(const feedback of ['Your answer is complete.','Add the missing required point.','Correct the misconception.']) {
      output={status:'evaluated',feedback,effectiveAnswer:'Reviewed fixture answer',requiredPointsMet:1,optionalPointsMet:1,misconceptionsFound:0,score:100};assert.ok((await realEvaluate(q,'Synthetic answer')).text.includes(feedback));
    }
    output={status:'unreliable',feedback:'Bad reference',effectiveAnswer:'',requiredPointsMet:0,optionalPointsMet:0,misconceptionsFound:0,score:0};assert.equal((await realEvaluate(q,'Synthetic')).text,'Unable to evaluate reliably.');
    for(const invalid of ['not JSON',{status:'evaluated',feedback:'ok',score:10},{status:'evaluated',feedback:''},new Error('provider unavailable')]) {
      output=invalid;const before=calls;await assert.rejects(realEvaluate(q,'Synthetic'),/Evaluation unavailable/);assert.equal(calls-before,2);
    }
    output={status:'evaluated',feedback:'Valid improvement',effectiveAnswer:'Reviewed fixture answer',requiredPointsMet:1,optionalPointsMet:1,misconceptionsFound:0,score:100};mode='truncated';await assert.rejects(realEvaluate(q,'Synthetic'));mode='recover';
    const before=calls;assert.match((await realEvaluate(q,'Synthetic')).text,/Valid improvement/);assert.equal(calls-before,2);
    mode='hang';global.setTimeout=(fn,ms,...args)=>originalTimer(fn,ms===18000?15:ms,...args);
    await assert.rejects(realEvaluate(q,'Synthetic'),/Evaluation unavailable/);assert.equal(aborts,2);
    mode='';assert.ok((await realEvaluate(q,'Synthetic')).text.includes('Valid improvement'));
    delete process.env.SARVAM_API_KEY;const unavailableCalls=calls;
    assert.equal(evaluator.evaluatorConfigured(),false);await assert.rejects(realEvaluate(q,'Synthetic'),/not configured/);assert.equal(calls,unavailableCalls);
  } finally {
    prototype.completions=original;global.setTimeout=originalTimer;
    if(oldKey===undefined)delete process.env.SARVAM_API_KEY;else process.env.SARVAM_API_KEY=oldKey;
    if(oldModel===undefined)delete process.env.AI_INTERVIEW_MODEL;else process.env.AI_INTERVIEW_MODEL=oldModel;
  }
});

test('authenticated sessions, immutable references, recovery, races and report retries', { timeout: 120000 }, async () => {
  const mongo = await MongoMemoryServer.create({ binary: { version: '8.2.6' } });
  let server;
  try {
    await mongoose.connect(mongo.getUri('ai_interview_test'));
    await Promise.all([InterviewBank.init(), InterviewSession.init()]);
    const admin = '111111111111111111111111', learner = '222222222222222222222222', stranger = '333333333333333333333333';
    const User = require('../src/models/user').default;
    await User.collection.insertOne({ _id: new mongoose.Types.ObjectId(admin), role: 'Admin', email: 'admin@example.test' });
    await User.collection.insertOne({ _id: new mongoose.Types.ObjectId(learner), role: 'User', email: 'learner@example.test' });
    const app = express(); app.use(express.json()); app.use(auth, router);
    server = await new Promise(resolve => { const listener = app.listen(0, '127.0.0.1', () => resolve(listener)); });
    const origin = `http://127.0.0.1:${server.address().port}`;
    async function request(path, body, user = learner, method = body ? 'POST' : 'GET') {
      const headers = { 'Content-Type': 'application/json' };
      if (user) headers.Authorization = `Bearer ${jwt.sign({ _id: user }, process.env.JWT_SECRET)}`;
      const response = await fetch(origin + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
      return { status: response.status, data: await response.json() };
    }
    assert.equal((await request('/catalog', null, null)).status, 401);
    assert.equal((await request('/bank')).status, 403);
    assert.equal((await request('/sessions', { moduleId: 'csa-certification', duration: 10, difficulty: 'Hard', requestId: 'a'.repeat(20) })).status, 400);
    const fixture = { questionId: 'fixture-1', version: 'v1', moduleId: 'csa-certification', topic: 'one', difficulty: 'Beginner', question: 'Synthetic question for tests only', referenceAnswer: 'Synthetic reference v1', requiredPoints: ['point'], optionalPoints: [], misconceptions: [], estimatedSeconds: 120, sourceDocument: 'synthetic-test.pdf', sourceVersion: 'test-v1', page: '1' };
    const imported = await request('/bank', fixture, admin);
    assert.equal(imported.status, 200); assert.equal(imported.data.status, 'draft');
    const config = { moduleId: fixture.moduleId, duration: 10, difficulty: 'Beginner', requestId: 'b'.repeat(20) };
    for (const duration of [15, 30]) {
      assert.equal((await request('/sessions', { ...config, duration })).status, 400);
    }
    assert.equal((await request('/sessions', config)).status, 409);
    assert.equal((await request(`/bank/${imported.data._id}/publish`, { reviewed: false }, admin)).status, 400);
    assert.equal((await request(`/bank/${imported.data._id}/publish`, { reviewed: true }, admin)).status, 200);
    assert.equal((await request('/bank', { ...fixture, referenceAnswer: 'Modified' }, admin)).status, 409);
    await InterviewBank.create({ ...fixture, questionId: 'fixture-2', topic: 'two', status: 'published' });
    await InterviewBank.create({ ...fixture, questionId: 'wrong-module', moduleId: 'cad-certification', status: 'published' });
    await InterviewBank.create({ ...fixture, questionId: 'wrong-level', difficulty: 'Hard', status: 'published' });
    const concurrent = await Promise.all([request('/sessions', config), request('/sessions', config)]);
    assert.equal(concurrent[0].data.id, concurrent[1].data.id);
    let s = concurrent[0].data;
    assert.equal((await request('/sessions', { ...config, moduleId: 'cad-certification', requestId: 'd'.repeat(20) })).status, 409);
    assert.equal(s.status, 'ready'); assert.equal(s.deadline, undefined); assert.equal(s.questions.length, 2);
    assert.equal(JSON.stringify(s).includes('referenceAnswer'), false);
    assert.equal(JSON.stringify(s).includes('Synthetic reference'), false);
    assert.equal((await request(`/sessions/${s.id}`, null, stranger)).status, 404);
    for (const path of ['start', 'finish', 'report', 'answers', 'cancel']) assert.equal((await request(`/sessions/${s.id}/${path}`, {}, stranger)).status, 404);
    assert.equal((await request(`/sessions/${s.id}/draft`, { questionId: 'q', text: 'x' }, stranger, 'PUT')).status, 404);
    s = (await request(`/sessions/${s.id}/start`, {})).data;
    const again = (await request(`/sessions/${s.id}/start`, {})).data;
    assert.equal(s.deadline, again.deadline);
    assert.deepEqual(s.questions, (await request(`/sessions/${s.id}`)).data.questions);
    assert.equal((await request(`/sessions/${s.id}/report`, {})).status, 409);
    assert.equal((await request(`/sessions/${s.id}/answers`, { questionId: 'wrong-module', text: 'x', skipped: false })).status, 409);
    const q = s.questions[0];
    const submission = { questionId: q.questionId, text: 'Synthetic learner answer', skipped: false };
    await Promise.all([request(`/sessions/${s.id}/answers`, submission), request(`/sessions/${s.id}/answers`, submission)]);
    assert.equal((await request(`/sessions/${s.id}`)).data.answers.length, 1);
    assert.equal((await request(`/sessions/${s.id}/answers`, { ...submission, text: 'changed' })).status, 409);
    // A later published revision must not replace a saved session reference.
    await InterviewBank.create({ ...fixture, questionId: q.questionId, version: 'v2', referenceAnswer: 'Synthetic reference v2', status: 'published' });
    await request(`/sessions/${s.id}/finish`, {});
    evaluator.evaluateAnswer = async () => { throw new Error('Mock provider outage'); };
    assert.equal((await request(`/sessions/${s.id}/report`, {})).status, 503);
    assert.equal((await request(`/sessions/${s.id}`)).data.feedback.length, 0);
    let evaluations = 0;
    evaluator.evaluateAnswer = async (reference, answer) => {
      evaluations++; assert.equal(reference.referenceAnswer, fixture.referenceAnswer); assert.equal(answer, submission.text);
      await new Promise(resolve => setTimeout(resolve, 25));
      return { status: 'evaluated', text: 'Mock feedback' };
    };
    await Promise.all([request(`/sessions/${s.id}/report`, {}), request(`/sessions/${s.id}/report`, {})]);
    assert.equal(evaluations, 1);
    s = (await request(`/sessions/${s.id}/report`, {})).data;
    assert.equal(s.status, 'completed'); assert.equal(s.feedback.length, 2); assert.equal(s.feedback[1].status, 'not_answered'); assert.match(s.feedback[1].text, /^Score: 0\/100/);
    await request(`/sessions/${s.id}/report`, {}); assert.equal(evaluations, 1);
    // Expiry recovers persisted final text; no late answer submissions.
    s = (await request('/sessions', { ...config, requestId: 'c'.repeat(20) })).data;
    s = (await request(`/sessions/${s.id}/start`, {})).data;
    await request(`/sessions/${s.id}/draft`, { questionId: s.questions[0].questionId, text: 'Saved final text' }, learner, 'PUT');
    await InterviewSession.updateOne({ _id: s.id }, { $set: { deadline: new Date(Date.now() - 10000) } });
    s = (await request(`/sessions/${s.id}`)).data;
    assert.equal(s.status, 'finalizing'); assert.equal(s.draft.text, 'Saved final text');
    assert.equal((await request(`/sessions/${s.id}/answers`, { questionId: s.questions[0].questionId, text: 'late', skipped: false })).status, 409);
    assert.equal(publicSession(await InterviewSession.findById(s.id)).questions.length, 2);
    const historical = await InterviewSession.create({ userId: learner, requestId: 'historical-fixture',
      moduleId: fixture.moduleId, duration: 15, difficulty: 'Beginner', status: 'completed' });
    const restored = (await request(`/sessions/${historical._id}`)).data;
    assert.equal(restored.duration, 15); assert.equal(restored.difficulty, 'Beginner');
  } finally {
    evaluator.evaluateAnswer = realEvaluate;
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect(); await mongo.stop();
  }
});

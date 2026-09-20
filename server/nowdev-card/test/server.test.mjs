import test from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { createCapture, isLoopback } from '../router.cjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const express = require('express');
import http from 'node:http';
import { EventEmitter } from 'node:events';
import { runCaptureInWorker } from '../lib/worker.cjs';

const frontend = 'http://localhost:5173';
async function fixture(t, runner = async () => {}, options = {}) {
  const capture = createCapture({ enabled: true, runner, cooldownMs: 0, ...options });
  const expressApp = express();
  expressApp.use('/api/nowdev-card', capture.handler);
  // Shared parsers and unrelated routes follow feature registration in production.
  expressApp.use(express.json());
  expressApp.get('/unrelated', (req, res) => res.json({ healthy: true }));
  const server = http.createServer(expressApp);
  const app = { server, async close() { await capture.close(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); } };
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve));
  t.after(() => app.close());
  const base = `http://127.0.0.1:${app.server.address().port}`;
  const config = await (await fetch(base + '/api/nowdev-card/config', { headers: { Origin: frontend } })).json();
  const headers = { Authorization: 'Bearer ' + config.apiToken, Origin: frontend, 'Content-Type': 'application/json' };
  const start = (body = { email: 'learner@example.test', password: 'test-only-password', consent: true }, extra = {}) => fetch(base + '/api/nowdev-card/start', { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify(body) });
  return { base, headers, start };
}

test('config and every job route reject missing, null, remote and lookalike origins', async t => {
  const { base, headers } = await fixture(t);
  const routes = [['GET', '/api/nowdev-card/config'], ['POST', '/api/nowdev-card/start'], ['GET', '/api/nowdev-card/jobs/' + 'a'.repeat(32)], ['POST', '/api/nowdev-card/jobs/' + 'a'.repeat(32) + '/dashboard'], ['POST', '/api/nowdev-card/jobs/' + 'a'.repeat(32) + '/cancel']];
  for (const Origin of [undefined, 'null', 'https://www.nowscripts.in', 'http://localhost:5174', 'http://localhost.attacker.test:5173', 'http://127.0.0.1:5173/']) {
    for (const [method, path] of routes) {
      const custom = { ...headers };
      if (Origin === undefined) delete custom.Origin; else custom.Origin = Origin;
      const response = await fetch(base + path, { method, headers: custom });
      assert.equal(response.status, 403, `${method} ${path} ${Origin}`);
      assert.equal(response.headers.get('access-control-allow-origin'), null);
      assert.equal(JSON.stringify(await response.json()).includes('apiToken'), false);
    }
  }
  // Native fetch normalizes Host; use an actual forged HTTP Host header here.
  const badHost = await new Promise((resolve, reject) => {
    const request = http.get(base + '/api/nowdev-card/config', { headers: { Origin: frontend, Host: 'attacker.test' } }, response => { response.resume(); resolve(response.statusCode); });
    request.on('error', reject);
  });
  assert.equal(badHost, 403);
});

test('only explicit local origins receive no-store config and restricted preflight', async t => {
  const { base } = await fixture(t);
  for (const Origin of [frontend, 'http://127.0.0.1:5173']) {
    const config = await fetch(base + '/api/nowdev-card/config', { headers: { Origin, 'Sec-Fetch-Site': 'cross-site' } });
    assert.equal(config.status, 200);
    assert.equal(config.headers.get('access-control-allow-origin'), Origin);
    assert.equal(config.headers.get('cache-control'), 'no-store');
    assert.equal(config.headers.get('access-control-allow-credentials'), null);
    const response = await fetch(base + '/api/nowdev-card/start', { method: 'OPTIONS', headers: { Origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization, content-type' } });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-headers'), 'Authorization, Content-Type');
  }
  for (const [method, requestedHeaders] of [['DELETE', 'authorization'], ['POST', 'x-unexpected']]) {
    assert.equal((await fetch(base + '/api/nowdev-card/start', { method: 'OPTIONS', headers: { Origin: frontend, 'Access-Control-Request-Method': method, 'Access-Control-Request-Headers': requestedHeaders } })).status, 403);
  }
  assert.throws(() => createCapture({ allowedOrigins: ['https://www.nowscripts.in'] }), /local HTTP/);
});

test('token, consent, content type and body size are enforced before runner invocation', async t => {
  let calls = 0;
  const { base, headers, start } = await fixture(t, async () => { calls++; });
  for (const Authorization of ['', 'Bearer wrong']) {
    assert.equal((await start(undefined, { Authorization })).status, 403);
    for (const [method, path] of [['GET', '/api/nowdev-card/jobs/' + 'a'.repeat(32)], ['POST', '/api/nowdev-card/jobs/' + 'a'.repeat(32) + '/cancel'], ['POST', '/api/nowdev-card/jobs/' + 'a'.repeat(32) + '/dashboard']]) {
      assert.equal((await fetch(base + path, { method, headers: { ...headers, Authorization } })).status, 403);
    }
  }
  for (const body of [{ email: 'learner@example.test', password: 'pw', consent: false }, { email: 'bad', password: 'pw', consent: true }, { email: 'learner@example.test', password: 'x'.repeat(9000), consent: true }]) assert.equal((await start(body)).status, 400);
  assert.equal((await start(undefined, { 'Content-Type': 'text/plain' })).status, 400);
  assert.equal(calls, 0);
});

test('one active job, dashboard control, cancellation and immediate credential cleanup', async t => {
  let credentialsRef, closeCalled = false;
  const { base, headers, start } = await fixture(t, async (job, credentials, update) => {
    credentialsRef = credentials;
    await new Promise(resolve => {
      job.closeBrowser = async () => { closeCalled = true; resolve(); };
      update({ state: 'waiting_for_user', message: 'Complete sign-in.' });
    });
  });
  const job = await (await start()).json();
  assert.equal((await start()).status, 409);
  assert.equal((await fetch(`${base}/api/nowdev-card/jobs/${job.id}/dashboard`, { method: 'POST', headers })).status, 202);
  const status = await (await fetch(`${base}/api/nowdev-card/jobs/${job.id}`, { headers })).json();
  assert.equal(JSON.stringify(status).includes('password'), false);
  assert.equal(JSON.stringify(status).includes('learner@example.test'), false);
  const cancelled = await (await fetch(`${base}/api/nowdev-card/jobs/${job.id}/cancel`, { method: 'POST', headers })).json();
  assert.equal(cancelled.state, 'cancelled'); assert.equal(cancelled.data, null); assert.equal(closeCalled, true);
  assert.equal(credentialsRef.password, ''); assert.equal(credentialsRef.email, '');
  assert.equal((await fetch(`${base}/api/nowdev-card/jobs/${job.id}/dashboard`, { method: 'POST', headers })).status, 409);
});

test('partial normalized results survive, unknown payload fields do not, and expired jobs clear', async t => {
  let credentialsRef;
  const { base, headers, start } = await fixture(t, async (job, credentials, update) => {
    credentialsRef = credentials;
    update({ state: 'partial', message: 'Partial capture.', data: { points: 0, keys: 0, password: 'must-not-return' }, displayName: 'Asha Rao', missing: ['completed'], capturedAt: new Date().toISOString() });
  }, { ttlMs: 200 });
  const job = await (await start()).json();
  const status = await (await fetch(`${base}/api/nowdev-card/jobs/${job.id}`, { headers })).json();
  assert.equal(status.state, 'partial'); assert.equal(status.data.points, 0); assert.equal(status.data.completed, null);
  assert.equal(status.displayName, 'Asha Rao'); assert.deepEqual(status.missing, ['completed']);
  assert.equal(JSON.stringify(status).includes('must-not-return'), false);
  assert.equal(credentialsRef.password, ''); assert.equal(credentialsRef.email, '');
  await delay(450);
  assert.equal((await fetch(`${base}/api/nowdev-card/jobs/${job.id}`, { headers })).status, 404);
});

test('runner errors are sanitized and credentials cleared', async t => {
  let credentialsRef;
  const { base, headers, start } = await fixture(t, async (job, credentials) => {
    credentialsRef = credentials;
    throw new Error(credentials.password);
  });
  const job = await (await start()).json();
  const status = await (await fetch(`${base}/api/nowdev-card/jobs/${job.id}`, { headers })).json();
  assert.equal(status.state, 'error'); assert.equal(JSON.stringify(status).includes('test-only-password'), false);
  assert.equal(credentialsRef.password, ''); assert.equal(credentialsRef.email, '');
});

test('disabled capture rejects local requests without affecting unrelated backend routes', async t => {
  const { base } = await fixture(t, async () => assert.fail('Disabled capture must not launch'), { enabled: false });
  assert.equal((await fetch(base + '/api/nowdev-card/config', { headers: { Origin: frontend } })).status, 403);
  assert.deepEqual(await (await fetch(base + '/unrelated')).json(), { healthy: true });
});

test('only a direct loopback connection can access capture, regardless of forged headers', async () => {
  for (const address of ['127.0.0.1', '::1', '::ffff:127.0.0.1']) assert.equal(isLoopback(address), true);
  for (const address of ['192.168.1.20', '198.51.100.4', '::ffff:192.168.1.20', undefined]) {
    const capture = createCapture({ enabled: true });
    let status;
    await capture.handler({ socket: { localPort: 5000, remoteAddress: address }, headers: { host: 'localhost:5000', origin: frontend, 'x-forwarded-for': '127.0.0.1' }, method: 'GET', url: '/config' }, {
      writeHead(code) { status = code; }, end() {}, setHeader() {}
    });
    assert.equal(status, 403);
    await capture.close();
  }
});

test('feature receives exact password characters before shared body sanitizers', async t => {
  let captured;
  const { start } = await fixture(t, async (job, credentials) => { captured = credentials.password; });
  const password = '<fixture>&$special"characters';
  assert.equal((await start({ email: 'learner@example.test', password, consent: true })).status, 202);
  assert.equal(captured, password);
});

test('browser worker isolates credentials and forwards controls without changing backend debug settings', async () => {
  const priorDebug = process.env.DEBUG;
  const priorPwDebug = process.env.PWDEBUG;
  let options, instance;
  class FakeWorker extends EventEmitter {
    messages = [];
    constructor(filename, config) { super(); options = structuredClone(config); instance = this; }
    postMessage(message) { this.messages.push(message); }
  }
  const credentials = { email: 'learner@example.test', password: 'fixture-only' };
  const job = {}, patches = [];
  const finished = runCaptureInWorker(job, credentials, patch => patches.push(patch), { WorkerClass: FakeWorker });
  assert.equal(credentials.password, '');
  assert.equal(options.workerData.credentials.password, 'fixture-only');
  assert.equal(options.env.DEBUG, undefined); assert.equal(options.env.PWDEBUG, undefined);
  assert.equal(process.env.DEBUG, priorDebug); assert.equal(process.env.PWDEBUG, priorPwDebug);
  job.navigateRequested = true;
  instance.emit('message', { state: 'waiting_for_user' });
  assert.equal(patches[0].state, 'waiting_for_user');
  job.cancelled = true;
  const closing = job.closeBrowser();
  instance.emit('message', { state: 'complete' });
  instance.emit('exit', 0);
  await Promise.all([finished, closing]);
  assert.deepEqual(instance.messages, [{ action: 'dashboard' }, { action: 'cancel' }]);
  assert.equal(patches.length, 1);
});

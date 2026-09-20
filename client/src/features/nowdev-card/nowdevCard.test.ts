import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, nextCopy, numberText, progress, readJob } from './cardModel';
import { CaptureClient } from './useCapture';
import { downloadCard, renderCardCanvas } from './renderCard';

const id = 'a'.repeat(32);
const token = 't'.repeat(43);
const job = (state = 'starting', extra = {}) => ({ id, state, message: state, data: null, displayName: null, missing: [], capturedAt: null, ...extra });
const response = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } });
async function until(predicate: () => boolean) {
  const deadline = Date.now() + 2000;
  while (!predicate()) {
    if (Date.now() > deadline) assert.fail('Capture state did not settle.');
    await new Promise(resolve => setTimeout(resolve, 2));
  }
}
function fixture(handler: (url: string, init?: RequestInit) => Promise<Response> | Response) {
  const requests: { url: string; init?: RequestInit }[] = [];
  const request: typeof fetch = async (input, init) => {
    const url = String(input); requests.push({ url, init });
    if (url.endsWith('/api/nowdev-card/config')) return response({ apiToken: token, mode: 'local-browser' });
    return handler(url, init);
  };
  return { client: new CaptureClient(request, 1), requests };
}

test('preserves zero, marks missing values and calculates rather than invents progress', () => {
  assert.equal(numberText(0), '0'); assert.equal(numberText(null), '—');
  assert.equal(progress(EMPTY), null);
  assert.equal(progress({ ...EMPTY, points: 0, remainingPoints: 100 }), 0);
  assert.equal(progress({ ...EMPTY, points: 25, remainingPoints: 75 }), 25);
  assert.equal(progress({ ...EMPTY, points: 0, remainingPoints: 0 }), null);
  assert.equal(nextCopy({ ...EMPTY, remainingKeys: 0 }), '0 keys to the next level');
});

test('maps sample fields, normalizes incomplete data and rejects empty success', () => {
  const result = readJob(job('partial', { data: { points: 0, accreditation: 0, inprogress: 0, achievements: 0, micro: -1 }, displayName: ' Asha Rao ', missing: ['completed', 'password'], capturedAt: 'invalid' }));
  for (const key of ['points', 'accreditation', 'inprogress', 'achievements'] as const) assert.equal(result.data?.[key], 0);
  assert.equal(result.data?.completed, null); assert.equal(result.data?.micro, null);
  assert.equal(result.displayName, 'Asha Rao'); assert.deepEqual(result.missing, ['completed']); assert.equal(result.capturedAt, null);
  assert.throws(() => readJob(job('complete')), /no usable statistics/);
});

test('connects, clears caller credentials, receives a named partial capture and never uses storage', async t => {
  const originalLocal = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSession = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  for (const key of ['localStorage', 'sessionStorage']) Object.defineProperty(globalThis, key, { configurable: true, get: () => { throw new Error('Persistent storage must not be accessed.'); } });
  t.after(() => {
    if (originalLocal) Object.defineProperty(globalThis, 'localStorage', originalLocal); else Reflect.deleteProperty(globalThis, 'localStorage');
    if (originalSession) Object.defineProperty(globalThis, 'sessionStorage', originalSession); else Reflect.deleteProperty(globalThis, 'sessionStorage');
  });
  const { client, requests } = fixture(url => url.endsWith('/api/nowdev-card/start') ? response(job()) : response(job('partial', { data: { points: 0, completed: 0 }, displayName: 'Asha Rao', missing: ['keys'] })));
  t.after(() => client.dispose());
  await client.connect();
  const credentials = { email: 'fixture@example.test', password: 'test-only-password', consent: true };
  const pending = client.start(credentials);
  assert.equal(credentials.email, ''); assert.equal(credentials.password, '');
  await pending; await until(() => !client.view.busy);
  assert.equal(client.view.job?.displayName, 'Asha Rao'); assert.equal(client.view.job?.data?.points, 0);
  assert.equal(new Headers(requests[0].init?.headers).has('Authorization'), false);
  assert.equal(new Headers(requests[1].init?.headers).get('Authorization'), `Bearer ${token}`);
  assert.equal(requests[1].init?.credentials, 'omit');
  client.disconnect();
  assert.equal(client.view.connected, false);
  const rejected = { email: 'fixture@example.test', password: 'not-sent', consent: true };
  await client.start(rejected);
  assert.equal(rejected.password, '');
  assert.equal(requests.filter(request => request.url.endsWith('/start')).length, 1);
});

test('retains control through MFA and supports dashboard and confirmed cancellation', async t => {
  const { client, requests } = fixture(url => response(url.endsWith('/dashboard') ? { accepted: true } : job(url.endsWith('/cancel') ? 'cancelled' : url.endsWith('/start') ? 'starting' : 'waiting_for_user')));
  t.after(() => client.dispose());
  await client.connect(); await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await until(() => client.view.job?.state === 'waiting_for_user');
  await client.openDashboard(); await client.cancel();
  assert.equal(client.view.busy, false); assert.equal(client.view.job, null);
  assert.ok(requests.some(request => request.url.endsWith('/dashboard')));
  assert.ok(requests.some(request => request.url.endsWith('/cancel')));
});

test('keeps job control after connection failures, then resumes status polling', async t => {
  let offline = true;
  const { client } = fixture(url => {
    if (url.endsWith('/start')) return response(job());
    if (offline) throw new TypeError('offline');
    return response(job('partial', { data: { points: 0 } }));
  });
  t.after(() => client.dispose());
  await client.connect(); await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await until(() => client.view.interrupted); assert.equal(client.view.busy, true);
  offline = false; client.retryStatus();
  await until(() => !client.view.busy); assert.equal(client.view.job?.data?.points, 0);
});

test('stale poll responses cannot overwrite cancellation', async t => {
  let finishPoll!: (value: Response) => void;
  const { client } = fixture(url => {
    if (url.endsWith('/start')) return response(job());
    if (url.endsWith('/cancel')) return response(job('cancelled'));
    return new Promise(resolve => { finishPoll = resolve; });
  });
  t.after(() => client.dispose());
  await client.connect(); await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await client.cancel(); finishPoll(response(job('partial', { data: { points: 99 } })));
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.equal(client.view.job, null); assert.equal(client.view.busy, false);
});

test('cancels a job whose start response arrives after navigation', async t => {
  let finishStart!: (value: Response) => void;
  const { client, requests } = fixture(url => url.endsWith('/start') ? new Promise(resolve => { finishStart = resolve; }) : response(job('cancelled')));
  t.after(() => client.dispose());
  await client.connect();
  const pending = client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  client.dispose(); finishStart(response(job())); await pending;
  const cancellations = requests.filter(request => request.url.endsWith('/cancel'));
  assert.equal(cancellations.length, 1);
  assert.equal(new Headers(cancellations[0].init?.headers).get('Authorization'), `Bearer ${token}`);
});

test('failed cancellation keeps controls available and a confirmed cancel allows retry', async t => {
  let failCancel = true;
  const { client } = fixture(url => url.endsWith('/cancel') ? response(job('cancelled'), failCancel ? 503 : 200) : response(job('starting')));
  t.after(() => client.dispose());
  await client.connect(); await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await client.cancel(); assert.equal(client.view.interrupted, true); assert.equal(client.view.busy, true);
  failCancel = false; await client.cancel(); assert.equal(client.view.busy, false);
  await client.start({ email: 'fixture@example.test', password: 'pw', consent: true }); assert.equal(client.view.busy, true);
  await client.cancel();
});

test('terminal errors allow a fresh capture and malformed config is rejected', async t => {
  const { client, requests } = fixture(url => response(job(url.endsWith('/start') ? 'starting' : 'error')));
  t.after(() => client.dispose());
  await client.connect(); await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await until(() => !client.view.busy);
  await client.start({ email: 'fixture@example.test', password: 'pw', consent: true });
  await until(() => !client.view.busy);
  assert.equal(requests.filter(request => request.url.endsWith('/start')).length, 2);
  const malformed = new CaptureClient(async () => response({ apiToken: 'bad' }));
  t.after(() => malformed.dispose()); await malformed.connect();
  assert.equal(malformed.view.connected, false);
});

function canvasFixture(t: { after: (callback: () => void) => void }) {
  const labels: string[] = [];
  const context = { fillStyle: '', strokeStyle: '', lineWidth: 0, font: '', textAlign: '', beginPath() {}, roundRect() {}, fill() {}, moveTo() {}, lineTo() {}, stroke() {}, measureText: (text: string) => ({ width: text.length * 10 }), fillText: (text: string) => labels.push(text) };
  const canvas = { width: 0, height: 0, getContext: () => context, toBlob: (callback: (blob: Blob) => void, type: string) => callback(new Blob(['png-fixture'], { type })) };
  let downloaded = '', removed = false;
  const anchor = { href: '', download: '', click() { downloaded = this.download; }, remove() { removed = true; } };
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { fonts: { ready: Promise.resolve() }, createElement: (tag: string) => tag === 'canvas' ? canvas : anchor, body: { append() {} } } });
  t.after(() => { if (original) Object.defineProperty(globalThis, 'document', original); else Reflect.deleteProperty(globalThis, 'document'); });
  return { labels, canvas, downloaded: () => downloaded, removed: () => removed };
}

test('canvas draws captured name, zero counts, missing markers and partial source at export resolution', async t => {
  const { labels } = canvasFixture(t);
  const canvas = await renderCardCanvas({ data: { ...EMPTY, points: 0, keys: 0 }, displayName: 'Asha Rao', partial: true, capturedAt: null });
  assert.equal(canvas.width, 1440); assert.equal(canvas.height, 1320);
  for (const label of ['Asha Rao', '0', '—', 'PARTIAL BROWSER CAPTURE']) assert.ok(labels.includes(label));
});

test('PNG export selects image/png, a safe filename, and releases its object URL', async t => {
  const f = canvasFixture(t);
  let blobType = '', revoked = false;
  const originalCreate = URL.createObjectURL, originalRevoke = URL.revokeObjectURL, originalTimeout = globalThis.setTimeout;
  URL.createObjectURL = blob => { blobType = blob instanceof Blob ? blob.type : ''; return 'blob:fixture'; };
  URL.revokeObjectURL = value => { assert.equal(value, 'blob:fixture'); revoked = true; };
  // Exercise the cleanup callback immediately without keeping the test alive for 30 seconds.
  globalThis.setTimeout = ((callback: () => void) => { callback(); return 0; }) as unknown as typeof setTimeout;
  t.after(() => { URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; globalThis.setTimeout = originalTimeout; });
  await downloadCard({ data: { ...EMPTY, points: 0 }, displayName: 'Asha / Rao', partial: true, capturedAt: null });
  assert.equal(blobType, 'image/png'); assert.equal(f.downloaded(), 'nowscripts-asha-rao-card.png'); assert.equal(f.removed(), true); assert.equal(revoked, true);
});

test('page renders empty statistics, capture controls and a disabled PNG action locally', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { hostname: 'localhost' } } });
  t.after(() => { if (original) Object.defineProperty(globalThis, 'window', original); else Reflect.deleteProperty(globalThis, 'window'); });
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { HelmetProvider } = require('react-helmet-async');
  const Page = loadPageForRender(t);
  const html: string = renderToStaticMarkup(React.createElement(HelmetProvider, {}, React.createElement(Page)));
  assert.match(html, /Awaiting capture/);
  assert.doesNotMatch(html, /Local companion port|companion-port|Reconnect/);
  assert.match(html, /disabled=""[^>]*>[^]*?Download PNG/);
  assert.ok(html.includes('lg:grid-cols-[minmax(290px,360px)_minmax(0,1fr)]'));
  assert.ok(!html.includes('2,890')); assert.ok(!html.includes('14,208'));
});

test('publicly hosted page explains local-only capture and disables submission', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { location: { hostname: 'www.nowscripts.in' } } });
  t.after(() => { if (original) Object.defineProperty(globalThis, 'window', original); else Reflect.deleteProperty(globalThis, 'window'); });
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { HelmetProvider } = require('react-helmet-async');
  const Page = require('../../pages/NowDevCard').default;
  const html: string = renderToStaticMarkup(React.createElement(HelmetProvider, {}, React.createElement(Page)));
  assert.match(html, /This hosted page cannot start a ServiceNow login/);
  assert.match(html, /disabled=""[^>]*>[^]*?Sign in &amp; fetch achievements<\/button>/);
});


function loadPageForRender(t: { after: (callback: () => void) => void }) {
  // Only substitute Vite's import.meta.env module in these in-process Node fixtures.
  const filename = require.resolve('../../baseUrl.ts');
  const previous = require.cache[filename];
  require.cache[filename] = { id: filename, filename, loaded: true, exports: { url: 'http://localhost:5000' } } as NodeModule;
  t.after(() => { if (previous) require.cache[filename] = previous; else delete require.cache[filename]; });
  return require('../../pages/NowDevCard').default;
}

test('uses the configured backend endpoint and rejects public capture backends', async t => {
  const urls: string[] = [];
  const request: typeof fetch = async input => { urls.push(String(input)); return response({ apiToken: token, mode: 'local-browser' }); };
  const client = new CaptureClient(request, 1, 'http://localhost:5007');
  t.after(() => client.dispose());
  await client.connect();
  assert.equal(urls[0], 'http://localhost:5007/api/nowdev-card/config');
  const remote = new CaptureClient(request, 1, 'https://example.test');
  t.after(() => remote.dispose());
  await remote.connect();
  assert.equal(remote.view.connected, false);
  assert.equal(urls.length, 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { runCapture, nameFromGreeting, readDashboardName, DASHBOARD } from '../lib/runner.cjs';

test('greeting parser preserves full Unicode names and rejects missing or truncated names', () => {
  assert.equal(nameFromGreeting('  Hello,  Asha   Rao  '), 'Asha Rao');
  assert.equal(nameFromGreeting('Hi, José 李'), 'José 李');
  for (const value of [null, '', 'Welcome back', 'Hello, ', 'Hello, Asha…', 'Hi, Asha...', 'Hello, ' + 'x'.repeat(201)]) assert.equal(nameFromGreeting(value), null);
});

function fixture({ origin = 'https://learning.servicenow.com', payload = { gamificationSummary: { points: 0, keys: 0, level: 'Challenger - Level 1' } }, interrupt = false } = {}) {
  let responseListener, closed = false, connections = 0;
  const fills = [], clicks = [], states = [];
  const item = {
    count: async () => 1, nth() { return this; }, isVisible: async () => true, isEnabled: async () => true,
    fill: async value => { fills.push(value); }, click: async () => { clicks.push('click'); },
    filter() { return this; }, first() { return this; }, waitFor: async () => {},
    innerText: async () => 'Hello, Asha Rao', allTextContents: async () => []
  };
  const page = {
    url: () => origin + '/now/lxp/learning-dashboard', isClosed: () => closed,
    locator: () => item, getByLabel: () => item, getByRole: () => item,
    goto: async () => {
      if (payload) responseListener({
        url: () => 'https://learning.servicenow.com/api/now/v1/batch', request: () => ({ resourceType: () => 'xhr' }),
        ok: () => true, headers: () => ({ 'content-type': 'application/json' }), text: async () => JSON.stringify(payload)
      });
    }
  };
  const browser = {
    close: async () => { closed = true; },
    isConnected: () => { if (interrupt) throw new Error('sensitive-browser-error'); return ++connections <= 1; },
    newContext: async () => ({ newPage: async () => page, on: (event, listener) => { responseListener = listener; } })
  };
  const chromium = { launch: async options => { assert.equal(options.headless, false); return browser; } };
  return { page, fills, clicks, states, closed: () => closed, options: { loadChromium: async () => chromium, sleep: async () => {} } };
}

test('runner keeps zero-valued partial results, greeting and closes browser before completion', async () => {
  const f = fixture(), credentials = { email: 'test@example.test', password: 'fixture-only' }, job = {};
  await runCapture(job, credentials, patch => { if (patch.data) assert.equal(f.closed(), true); f.states.push(patch); }, f.options);
  const result = f.states.at(-1);
  assert.equal(result.state, 'partial'); assert.equal(result.data.points, 0); assert.equal(result.data.keys, 0);
  assert.equal(result.displayName, 'Asha Rao'); assert.ok(result.missing.includes('completed'));
  assert.equal(credentials.password, ''); assert.equal(credentials.email, ''); assert.equal(job.finished, true);
});

test('runner preserves already collected data after a later browser failure', async () => {
  const f = fixture({ interrupt: true }), credentials = { email: 'test@example.test', password: 'fixture-only' };
  await runCapture({}, credentials, patch => f.states.push(patch), f.options);
  assert.equal(f.states.at(-1).state, 'partial');
  assert.equal(f.states.at(-1).data.points, 0);
  assert.equal(JSON.stringify(f.states).includes('sensitive-browser-error'), false);
  assert.equal(credentials.password, '');
});

test('complete statistics and a greeting yield a complete capture', async () => {
  const f = fixture({ payload: {
    learnerDashboardCounts: { mainline: 0, micro: 0, accreditation: 0, suite: 0, badge: 0, inprogress: 0, completed: 0, achievementSectionCount: 0 },
    gamificationSummary: { points: 0, keys: 0, level: 'Challenger - Level 1' }
  } });
  await runCapture({}, { email: 'test@example.test', password: 'fixture-only' }, patch => f.states.push(patch), f.options);
  assert.equal(f.states.at(-1).state, 'complete');
  assert.deepEqual(f.states.at(-1).missing, []);
});

test('automatic credentials fill once on exact signon origin; MFA remains interactive', async () => {
  const f = fixture({ origin: 'https://signon.servicenow.com', payload: null });
  const credentials = { email: 'test@example.test', password: 'fixture-only' };
  await runCapture({}, credentials, patch => f.states.push(patch), f.options);
  assert.deepEqual(f.fills, ['test@example.test', 'fixture-only']);
  assert.equal(f.clicks.length, 2);
  assert.ok(f.states.some(patch => patch.state === 'waiting_for_user'));
  assert.equal(credentials.password, ''); assert.equal(credentials.email, '');
});

test('SSO origin never receives automatic credentials and requests manual completion', async () => {
  const f = fixture({ origin: 'https://company.example.test', payload: null });
  const credentials = { email: 'test@example.test', password: 'fixture-only' };
  await runCapture({}, credentials, patch => f.states.push(patch), f.options);
  assert.deepEqual(f.fills, []);
  assert.ok(f.states.some(patch => patch.state === 'waiting_for_user' && patch.message.includes('another sign-in provider')));
  assert.equal(credentials.password, ''); assert.equal(credentials.email, '');
});

test('cancellation while loading the browser releases credentials without launching', async () => {
  let launchCalled = false;
  const credentials = { email: 'test@example.test', password: 'fixture-only' }, job = {};
  await runCapture(job, credentials, () => {}, { loadChromium: async () => { job.cancelled = true; return { launch: async () => { launchCalled = true; } }; } });
  assert.equal(launchCalled, false); assert.equal(credentials.password, ''); assert.equal(job.finished, true);
});

test('greeting cannot be read from an unrelated origin', async () => {
  let accessed = false;
  assert.equal(await readDashboardName({ isClosed: () => false, url: () => 'https://learning.servicenow.com.attacker.test/', locator: () => { accessed = true; } }), null);
  assert.equal(accessed, false);
});

test('real Chromium reads an open-shadow-root greeting and falls back to visible headings (offline)', { skip: process.env.NOWDEV_REAL_BROWSER_TESTS !== '1' }, async t => {
  let chromium;
  try { ({ chromium } = await import(process.env.NOWDEV_TEST_PLAYWRIGHT || 'playwright')); }
  catch { t.skip('Install the companion Playwright dependency to run the real DOM fixture.'); return; }
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const context = await browser.newContext();
  // Fulfil every request locally: no ServiceNow account or network request is used.
  await context.route('**/*', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><now-stylized-text></now-stylized-text><h1>Hi, Fallback Person</h1>' }));
  const page = await context.newPage();
  await page.goto(DASHBOARD);
  await page.evaluate(() => {
    const root = document.querySelector('now-stylized-text').attachShadow({ mode: 'open' });
    root.innerHTML = '<span>Hello, Asha Rao</span>';
  });
  assert.equal(await readDashboardName(page), 'Asha Rao');
  await page.evaluate(() => { document.querySelector('now-stylized-text').remove(); });
  assert.equal(await readDashboardName(page), 'Fallback Person');
});

// Feature-scoped capture handler mounted on the existing Express server. No separate listener.
const { randomBytes, timingSafeEqual } = require('node:crypto');
const { runCaptureInWorker: runCapture } = require('./lib/worker.cjs');
const { EMPTY } = require('./lib/model.cjs');

const TERMINAL = new Set(['complete', 'partial', 'error', 'cancelled']);
const LOCAL_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

function validateCredentials(body) {
  if (!body || body.consent !== true) throw new Error('Confirm that this is your account and that you authorize this one-time capture.');
  if (typeof body.email !== 'string' || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) throw new Error('Enter a valid learning account email.');
  if (typeof body.password !== 'string' || !body.password || body.password.length > 1024) throw new Error('Enter your learning account password.');
  return { email: body.email.trim(), password: body.password };
}

async function readJSON(req) {
  // Feature mounted before shared parsers so passwords are never transformed.
  req.setTimeout(15000, () => req.destroy());
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] ?? '')) throw new Error('Expected a JSON request.');
  const chunks = [];
  let bytes = 0;
  let buffer;
  try {
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 8192) { chunk.fill(0); throw new Error('Request is too large.'); }
      chunks.push(chunk);
    }
    buffer = Buffer.concat(chunks);
    try { return JSON.parse(buffer.toString('utf8')); }
    catch { throw new Error('Invalid JSON request.'); }
  } finally {
    req.setTimeout(0);
    buffer?.fill(0);
    for (const chunk of chunks) chunk.fill(0);
  }
}

function safeToken(header, token) {
  const input = Buffer.from(typeof header === 'string' ? header : '');
  const expected = Buffer.from('Bearer ' + token);
  return input.length === expected.length && timingSafeEqual(input, expected);
}

function createCapture({ enabled = false, runner = runCapture, cooldownMs = 5000, ttlMs = 15 * 60 * 1000, allowedOrigins = LOCAL_ORIGINS } = {}) {
  // Even explicit configuration must stay on loopback HTTP origins.
  const origins = new Set(allowedOrigins.map(value => {
    const parsed = new URL(value);
    if (parsed.origin !== value || parsed.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(parsed.hostname)) {
      throw new Error('Capture frontend origins must be exact local HTTP origins.');
    }
    return value;
  }));
  const token = randomBytes(32).toString('base64url');
  const jobs = new Map();
  let active = null, lastStart = 0;
  const securityHeaders = {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    'Vary': 'Origin'
  };
  const snapshot = job => ({
    id: job.id, state: job.state, message: job.message,
    data: job.data ? Object.fromEntries(Object.keys(EMPTY).map(key => [key, job.data[key] ?? null])) : null,
    displayName: job.displayName ?? null, missing: job.missing ?? [], capturedAt: job.capturedAt ?? null
  });
  const cancel = async job => {
    if (!job || job.cancelled) return;
    job.cancelled = true;
    job.state = 'cancelled';
    job.message = 'Session cancelled. Browser closed and captured details cleared.';
    job.data = null; job.displayName = null; job.capturedAt = null; job.missing = [];
    // Clear immediately, including cancellation while Chromium is still launching.
    job.clearCredentials?.();
    await job.closeBrowser?.();
  };
  const handler = async (req, res) => {
    let body;
    const respond = (status, payload) => {
      res.writeHead(status, { ...securityHeaders, 'Content-Type': 'application/json; charset=utf-8' });
      res.end(payload === undefined ? undefined : JSON.stringify(payload));
    };
    try {
      const port = req.socket.localPort;
      const hostAllowed = new Set([`127.0.0.1:${port}`, `localhost:${port}`]).has(req.headers.host);
      const origin = req.headers.origin;
      // Apply before /config, preflight, status, and all mutations. No missing/null Origin bypass.
      if (!enabled || !isLoopback(req.socket.remoteAddress) || !hostAllowed || typeof origin !== 'string' || !origins.has(origin)) {
        return respond(403, { error: 'Capture is available only through the local development backend and an allowed local frontend.' });
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      if (req.method === 'OPTIONS') {
        const method = req.headers['access-control-request-method'];
        const headers = String(req.headers['access-control-request-headers'] ?? '').toLowerCase().split(',').map(value => value.trim()).filter(Boolean);
        if (!['GET', 'POST'].includes(method) || headers.some(value => !['authorization', 'content-type'].includes(value))) {
          return respond(403, { error: 'Preflight rejected.' });
        }
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
        return respond(204);
      }
      const url = new URL(req.url, `http://${req.headers.host}`);
      if (req.method === 'GET' && url.pathname === '/config') {
        return respond(200, { apiToken: token, mode: 'local-browser', version: '0.2.0' });
      }
      if (!safeToken(req.headers.authorization, token)) return respond(403, { error: 'Refresh the page to reconnect to the capture service.' });
      if (req.method === 'POST' && url.pathname === '/start') {
        if (active && !active.finished) return respond(409, { error: 'A browser session is already running. Finish or cancel it first.' });
        if (Date.now() - lastStart < cooldownMs) return respond(429, { error: 'Wait a few seconds before starting another session.' });
        body = await readJSON(req);
        const credentials = validateCredentials(body);
        body.password = ''; body.email = ''; body = null;
        // Another request may have completed readJSON while this request awaited its body.
        if (active && !active.finished) {
          credentials.password = ''; credentials.email = '';
          return respond(409, { error: 'A browser session is already running. Finish or cancel it first.' });
        }
        lastStart = Date.now();
        for (const [key, value] of jobs) if (value.finished) jobs.delete(key);
        const job = {
          id: randomBytes(24).toString('base64url'), state: 'starting',
          message: 'Starting a temporary browser session…', createdAt: Date.now(),
          cancelled: false, finished: false,
          clearCredentials: () => { credentials.password = ''; credentials.email = ''; }
        };
        jobs.set(job.id, job); active = job;
        respond(202, snapshot(job));
        job.task = Promise.resolve().then(() => runner(job, credentials, patch => {
          if (!job.cancelled) Object.assign(job, patch);
        })).catch(() => {
          if (!job.cancelled) { job.state = 'error'; job.message = 'Capture ended unexpectedly. Please try again.'; }
        }).finally(() => {
          job.clearCredentials(); job.clearCredentials = null;
          job.finished = true;
          if (active === job) active = null;
        });
        return;
      }
      const match = url.pathname.match(/^\/jobs\/([A-Za-z0-9_-]{32})(?:\/(cancel|dashboard))?$/);
      if (match) {
        const job = jobs.get(match[1]);
        if (!job) return respond(404, { error: 'This session has expired. Start a new capture.' });
        if (req.method === 'GET' && !match[2]) return respond(200, snapshot(job));
        if (req.method === 'POST' && match[2] === 'cancel') {
          await cancel(job);
          return respond(200, snapshot(job));
        }
        if (req.method === 'POST' && match[2] === 'dashboard') {
          if (TERMINAL.has(job.state) || job.finished || job.cancelled) return respond(409, { error: 'This browser session has ended. Start a new capture.' });
          job.navigateRequested = true;
          return respond(202, { accepted: true });
        }
      }
      respond(404, { error: 'Not found.' });
    } catch (error) {
      const allowed = /^(Confirm that|Enter a valid|Enter your learning|Expected a JSON|Request is too large|Invalid JSON)/;
      respond(400, { error: allowed.test(error.message ?? '') ? error.message : 'Could not process the request.' });
    } finally {
      if (body && typeof body === 'object') { body.password = ''; body.email = ''; }
    }
  };
  const cleaner = setInterval(() => {
    for (const [key, job] of jobs) if (Date.now() - job.createdAt > ttlMs) {
      void cancel(job).finally(() => jobs.delete(key));
    }
  }, Math.min(ttlMs, 30000));
  cleaner.unref();
  return {
    handler,
    async close() {
      clearInterval(cleaner);
      await Promise.allSettled([...jobs.values()].map(cancel));
      await Promise.allSettled([...jobs.values()].map(job => job.task));
    }
  };
}

function isLoopback(address) {
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address);
}
exports.createCapture = createCapture;
exports.isLoopback = isLoopback;
exports.validateCredentials = validateCredentials;

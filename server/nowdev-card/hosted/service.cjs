const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { statfsSync } = require('node:fs');
const { Server } = require('socket.io');
const { verifyTicket, httpsOrigin, limiter } = require('./tickets.cjs');
const { spawnSession } = require('./session.cjs');
const { EMPTY } = require('../lib/model.cjs');
const TERMINAL = new Set(['complete', 'partial', 'error', 'cancelled']);

function createService({ secret, origins, maxSessions = 2, spawn = spawnSession,
  sessionMs = 6 * 60000, disconnectMs = 15000, retentionMs = 5 * 60000, leaseMs = 8 * 60000 } = {}) {
  if (!secret || secret.length < 32) throw new Error('A dedicated capture secret of at least 32 characters is required.');
  if (!Number.isInteger(maxSessions) || maxSessions < 1 || maxSessions > 10) throw new Error('Invalid capacity.');
  const allowed = new Set(origins.map(httpsOrigin));
  const take = limiter();
  const jobs = new Map(), tickets = new Map(), connections = new Map();
  let closing = false;
  const server = http.createServer((req, res) => {
    res.writeHead(req.url === '/healthz' && !closing ? 200 : 404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ ready: !closing && req.url === '/healthz' }));
  });
  const io = new Server(server, {
    path: '/nowdev-stream', transports: ['websocket'], serveClient: false,
    maxHttpBufferSize: 4096, perMessageDeflate: false, connectTimeout: 5000,
    allowRequest: (req, done) => done(null, !closing && allowed.has(req.headers.origin) && take('ip:' + req.socket.remoteAddress, 60, 60000))
  });
  const snapshot = job => ({ id: job.id, state: job.state, message: job.message, data: job.data,
    displayName: job.displayName, missing: job.missing, capturedAt: job.capturedAt });
  const emit = job => connections.get(job.owner)?.emit('state', snapshot(job));
  const cancel = job => {
    if (!job) return;
    job.state = 'cancelled'; job.message = 'Cancelled. Browser and captured details cleared.';
    job.data = null; job.displayName = null; job.missing = []; job.capturedAt = null;
    job.session?.cancel(); job.session?.kill(); emit(job);
  };
  io.use((socket, next) => {
    try {
      const claim = verifyTicket(secret, socket.handshake.auth?.ticket, socket.handshake.headers.origin);
      socket.handshake.auth = {};
      if (tickets.has(claim.jti) || connections.has(claim.sub) || connections.size >= 100 || !take('connect:' + claim.sub, 30, 3600000)) throw new Error();
      tickets.set(claim.jti, claim.exp * 1000);
      socket.data.owner = claim.sub;
      // Reserve ownership before the asynchronous connection event.
      connections.set(claim.sub, socket);
      next();
    } catch { next(new Error('Connection denied. Sign in and request a new capture connection.')); }
  });
  io.on('connection', socket => {
    const owner = socket.data.owner;
    const existing = jobs.get(owner);
    if (existing) { clearTimeout(existing.disconnected); emit(existing); }
    const lease = setTimeout(() => socket.disconnect(true), leaseMs);
    const respond = (ack, value) => { if (typeof ack === 'function') ack(value); };
    socket.on('start', (body, ack) => {
      if (body?.consent !== true || Object.keys(body).some(key => key !== 'consent')) return respond(ack, { error: 'Consent is required. Enter credentials only in the remote ServiceNow page.' });
      if (jobs.get(owner)?.session) return respond(ack, { error: 'Finish or cancel your current capture first.' });
      if ([...jobs.values()].filter(job => job.session).length >= maxSessions) return respond(ack, { error: 'All capture browsers are busy. Try again shortly.' });
      if (!take('start:' + owner, 3, 3600000)) return respond(ack, { error: 'Capture limit reached. Try again in an hour.' });
      const job = { owner, id: randomBytes(24).toString('base64url'), state: 'starting',
        message: 'Starting your isolated browser.', data: null, displayName: null, missing: [], capturedAt: null, created: Date.now() };
      clearTimeout(jobs.get(owner)?.disconnected);
      jobs.set(owner, job);
      try {
        job.session = spawn(message => {
          if (message.type === 'closed') {
            job.session = null; clearTimeout(job.deadline); clearTimeout(job.disconnected);
            job.expires = Date.now() + retentionMs;
            if (!TERMINAL.has(job.state)) { job.state = 'error'; job.message = 'Browser ended without captured results.'; }
            emit(job); return;
          }
          if (job.state === 'cancelled') return;
          if (message.type === 'failure') { job.state = 'error'; job.message = 'Capture timed out or the browser became unavailable.'; emit(job); }
          if (message.type !== 'state') return;
          const patch = message.patch;
          if (!['starting', 'opening', 'waiting_for_user', 'capturing', 'complete', 'partial', 'error'].includes(patch.state)) return;
          job.state = patch.state;
          job.message = typeof patch.message === 'string' ? patch.message.slice(0, 1000) : 'Capture in progress.';
          if (patch.data) {
            job.data = Object.fromEntries(Object.keys(EMPTY).map(key => {
              const value = patch.data[key];
              const safe = ['level', 'nextLevel'].includes(key) ? typeof value === 'string' && value.length <= 100 : Number.isSafeInteger(value) && value >= 0 && value <= 1000000000;
              return [key, safe ? value : null];
            }));
            job.displayName = typeof patch.displayName === 'string' ? patch.displayName.slice(0, 200) : null;
            job.missing = Array.isArray(patch.missing) ? patch.missing.filter(key => key in EMPTY || key === 'displayName') : [];
            job.capturedAt = new Date().toISOString();
          }
          if (['complete', 'partial'].includes(job.state) && (!job.data || Object.values(job.data).every(value => value === null))) {
            job.state = 'error'; job.message = 'No usable achievements were captured.';
          }
          emit(job);
        });
        job.deadline = setTimeout(() => job.session?.stop(), sessionMs);
        respond(ack, { job: snapshot(job) }); emit(job);
      } catch {
        job.state = 'error'; job.message = 'Could not start a capture browser.'; job.expires = Date.now() + retentionMs;
        respond(ack, { error: job.message }); emit(job);
      }
    });
    socket.on('cancel', (_, ack) => { cancel(jobs.get(owner)); respond(ack, { ok: true }); });
    for (const action of ['frame', 'input', 'dashboard', 'tab']) socket.on(action, async (value, ack) => {
      const job = jobs.get(owner);
      if (!job?.session || TERMINAL.has(job.state)) return respond(ack, { value: null });
      const limit = action === 'input' ? 100 : action === 'frame' ? 8 : 2;
      if (!take(action + ':' + owner, limit, 1000)) return respond(ack, { error: 'Slow down and try again.' });
      const result = await job.session.request(action, value);
      if (job.state === 'cancelled' || !socket.connected) return;
      respond(ack, { value: result });
    });
    socket.on('disconnect', () => {
      clearTimeout(lease);
      if (connections.get(owner) === socket) connections.delete(owner);
      const job = jobs.get(owner);
      if (job?.session) job.disconnected = setTimeout(() => job.session?.stop(), disconnectMs);
    });
  });
  const cleaner = setInterval(() => {
    for (const [id, expiry] of tickets) if (expiry <= Date.now()) tickets.delete(id);
    for (const [owner, job] of jobs) if (!job.session && job.expires <= Date.now()) jobs.delete(owner);
  }, 1000);
  cleaner.unref();
  return { server, async close() {
    closing = true; clearInterval(cleaner);
    for (const job of jobs.values()) { clearTimeout(job.deadline); clearTimeout(job.disconnected); cancel(job); }
    await new Promise(resolve => io.close(resolve));
    jobs.clear(); connections.clear(); tickets.clear();
  } };
}

async function main() {
  if (process.platform !== 'linux' || process.getuid() === 0 || statfsSync('/sessions').type !== 0x01021994) throw new Error('Non-root Linux and /sessions tmpfs are required.');
  const proxy = new URL(process.env.NOWDEV_EGRESS_PROXY);
  if (proxy.protocol !== 'http:' || proxy.username || proxy.password) throw new Error('Configure the private CONNECT egress proxy without credentials.');
  // Fail startup if Chromium cannot run with its sandbox; never fall back to --no-sandbox.
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ headless: false, chromiumSandbox: true });
  await browser.close();
  const service = createService({ secret: process.env.NOWDEV_CAPTURE_SECRET,
    origins: (process.env.NOWDEV_CAPTURE_ORIGINS || '').split(',').filter(Boolean),
    maxSessions: Number(process.env.NOWDEV_MAX_SESSIONS || 2) });
  service.server.listen(Number(process.env.PORT || 8080), '0.0.0.0');
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => { void service.close().then(() => process.exit(0)); });
}

if (require.main === module) main().catch(() => { console.error('NowDevCard capture startup failed. Check sandbox, tmpfs, proxy and capture configuration.'); process.exitCode = 1; });
module.exports = { createService };

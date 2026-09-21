const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');

const ISSUER = 'nowscripts-nowdev-card';
const AUDIENCE = 'nowdev-card-browser';

function httpsOrigin(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.origin !== value || url.username || url.password) throw new Error('An exact HTTPS origin is required.');
  return value;
}

// Bounded, single-instance windows. The capture deployment must have one replica.
function limiter(maxKeys = 10000, now = Date.now) {
  const windows = new Map();
  return (key, limit, duration) => {
    const time = now();
    for (const [id, item] of windows) if (item.until <= time) windows.delete(id);
    let item = windows.get(key);
    if (!item) {
      if (windows.size >= maxKeys) return false;
      item = { count: 0, until: time + duration };
      windows.set(key, item);
    }
    return ++item.count <= limit;
  };
}

function signTicket(secret, userId, origin) {
  return jwt.sign({ origin }, secret, {
    algorithm: 'HS256', subject: userId, issuer: ISSUER, audience: AUDIENCE,
    expiresIn: 60, jwtid: randomBytes(24).toString('base64url')
  });
}

function verifyTicket(secret, ticket, origin) {
  if (typeof ticket !== 'string' || ticket.length > 2048) throw new Error('Invalid ticket.');
  const claims = jwt.verify(ticket, secret, { algorithms: ['HS256'], issuer: ISSUER, audience: AUDIENCE, maxAge: '60s' });
  if (!claims || typeof claims !== 'object' || !/^[a-fA-F0-9]{24}$/.test(claims.sub || '') ||
      !/^[A-Za-z0-9_-]{32}$/.test(claims.jti || '') || claims.origin !== origin ||
      !Number.isInteger(claims.exp) || claims.exp - claims.iat > 60) throw new Error('Invalid ticket.');
  return claims;
}

function createTicketHandler({ authenticate, secret = process.env.NOWDEV_CAPTURE_SECRET,
  serviceUrl = process.env.NOWDEV_CAPTURE_URL, origins = process.env.NOWDEV_CAPTURE_ORIGINS || '' } = {}) {
  const allowed = new Set(origins.split(',').filter(Boolean).map(httpsOrigin));
  if (serviceUrl) httpsOrigin(serviceUrl);
  const take = limiter();
  return (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const origin = req.headers.origin;
    if (!secret || secret.length < 32 || !serviceUrl || !allowed.size) {
      return res.status(503).json({ error: 'Hosted capture is not configured yet. Preview and PNG export remain available after a capture.' });
    }
    if (!allowed.has(origin)) return res.status(403).json({ error: 'Capture origin rejected.' });
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'POST');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      return res.status(204).end();
    }
    if (req.method !== 'POST' || req.path !== '/ticket') return res.status(404).end();
    return authenticate(req, res, () => {
      if (!take(req.userId, 20, 60000)) return res.status(429).json({ error: 'Too many connection requests. Try again in a minute.' });
      res.json({ ticket: signTicket(secret, req.userId, origin), serviceUrl, expiresIn: 60 });
    });
  };
}

module.exports = { createTicketHandler, signTicket, verifyTicket, httpsOrigin, limiter };

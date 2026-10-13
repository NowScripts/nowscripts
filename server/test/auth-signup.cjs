// Mock-only registration/auth regression checks.
// Never imports app startup, never connects to MongoDB, never sends mail.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

/** Loads a server TS module in an isolated CommonJS context with module mocks. */
function load(file, mocks = {}, relative = {}) {
  const filename = path.resolve(__dirname, '../src', file);
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;

  const context = {
    exports: {},
    Buffer,
    console,
    process,
    setTimeout,
    clearTimeout,
    require(name) {
      if (name === 'express-async-handler') return (fn) => fn;
      if (name in mocks) return mocks[name];
      if (name in relative) return load(relative[name], mocks, relative);
      if (name.startsWith('.')) return {}; // unmocked project module
      return require(name); // real node_modules dependency
    },
  };

  vm.runInNewContext(code, context);
  return context.exports;
}

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(n) { this.statusCode = n; return this; },
    json(v) { this.body = v; return this; },
    send(v) { this.body = v; return this; },
    setHeader() {},
  };
}

function request(body, extra = {}) {
  return {
    body,
    requestId: 'test-request-id',
    ip: '127.0.0.1',
    headers: { 'user-agent': 'node-test' },
    ...extra,
  };
}

/** Captures what the controller passed to next() instead of throwing. */
function captureNext() {
  const calls = [];
  const next = (err) => calls.push(err);
  next.calls = calls;
  return next;
}

const VALID_BODY = {
  name: 'Test Learner',
  email: 'Learner@Example.com',
  password: 'Str0ng!Pass',
  confirmPassword: 'Str0ng!Pass',
};

const SENT = { ok: true, code: 'MAIL_SENT' };

/**
 * Builds the auth controller with a mailer whose delivery outcome is controllable and a
 * call-order recorder so we can prove the confirmation record is stored before sending.
 */
function loadAuthController(options = {}) {
  const events = [];
  const created = [];
  const updates = [];
  const mailer = {
    isMailConfigured: () => true,
    sendEmailVerification: async () => {
      events.push('send');
      return options.delivery ?? SENT;
    },
    sendOTP: async () => options.delivery ?? SENT,
  };

  const emailVerification = {
    findOneAndUpdate: async (filter, update) => {
      events.push('store-code');
      options.onStoreCode?.(filter, update);
      return { ...filter, ...update };
    },
    findOne: async (filter) => options.verificationRecord?.(filter) ?? null,
    updateOne: async () => { events.push('increment-attempts'); },
    deleteOne: async (filter) => { events.push('delete-code'); options.onDeleteCode?.(filter); },
  };

  const userModel = {
    findOne: async (filter) => options.existingUser?.(filter) ?? null,
    find: async () => options.matchingUsers ?? [],
    create: async (doc) => {
      events.push('create-user');
      created.push(doc);
      if (options.createError) throw options.createError;
      return { _id: '0123456789abcdef01234567', name: doc.name, email: doc.email };
    },
    findOneAndUpdate: async (filter, update, opts) => {
      events.push('update-user');
      updates.push({ filter, update, opts });
      options.onUpdateUser?.(filter, update, opts);
      return options.updatedUser ?? null;
    },
    updateOne: async (filter, update) => { updates.push({ filter, update }); },
    findById: () => ({ select: async () => options.sessionUser ?? null }),
  };

  const controller = load('controllers/auth.controller.ts', {
    '../models/user': userModel,
    '../models/email_verification': emailVerification,
    '../models/activity_log': { create: async () => ({}) },
    '../models/token': class Token {
      constructor(doc) { this.doc = doc; }
      async save() { return this.doc; }
    },
    '../models/session': { create: async () => ({}) },
    '../models/password_reset': {},
    '../utils/mailer': mailer,
    '../utils/log': { logEvent: () => {}, describeMailError: () => ({}), sanitizeFields: (v) => v },
    '../utils/googleClient': {
      getGoogleClient: () => options.googleClient ?? null,
      getGoogleClientId: () => options.googleClientId ?? null,
    },
    '../utils/envalid': { ...(options.env ?? {}), JWT_SECRET: 'test-secret', JWT_REFRESH_SECRET: 'test-refresh-secret' },
    '../utils/ServerError': load('utils/ServerError.ts'),
    '../utils/avatarUrl': load('utils/avatarUrl.ts'),
  }, {});

  return { controller, events, created, updates };
}

/* ------------------------------------------------------------------ registration */

test('successful registration leaves the account pending, stores the code first and reports the intended response', async () => {
  let stored;
  const { controller, events, created } = loadAuthController({
    existingUser: () => null,
    onStoreCode: (filter, update) => { stored = { filter, update }; },
  });

  const res = response();
  await controller.register(request(VALID_BODY), res, captureNext());

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.verificationRequired, true);
  assert.equal(res.body.emailSent, true);
  assert.equal(res.body.email, 'learner@example.com', 'email is normalised to lower case');

  // The account exists but is not usable until the code is confirmed.
  assert.equal(created.length, 1);
  assert.equal(created[0].isVerified, false);
  // The controller builds authProviders inside the vm context, so its prototype is that
  // context's Array.prototype. deepStrictEqual compares [[Prototype]] with ===, so the
  // array is normalised into this realm first; Array.isArray also guards against the
  // value being a plain string, which Array.from would otherwise split into characters.
  assert.ok(Array.isArray(created[0].authProviders));
  assert.deepStrictEqual(Array.from(created[0].authProviders), ['password']);
  assert.notEqual(created[0].password, VALID_BODY.password, 'the stored password is hashed');
  assert.match(created[0].password, /^\$2[aby]\$/, 'the stored password is a bcrypt hash');

  // The confirmation record is written before delivery is attempted, so a failed send is
  // recoverable through "Resend confirmation code" without creating another account.
  assert.deepEqual(events, ['create-user', 'store-code', 'send']);

  assert.match(stored.update.code, /^\d{6}$/);
  assert.equal(stored.update.attempts, 0);
  assert(stored.update.expiresAt.getTime() > Date.now(), 'the confirmation code expires in the future');

  // No credential material is echoed back to the client.
  const serialised = JSON.stringify(res.body);
  assert(!/password|\$2[aby]\$/.test(serialised));
});

test('a mail failure keeps the account pending and returns a bounded, sanitised 503', async () => {
  const { controller, events } = loadAuthController({
    existingUser: () => null,
    delivery: { ok: false, code: 'MAIL_TIMEOUT', reason: 'connect ETIMEDOUT 1.2.3.4:465' },
  });

  const res = response();
  await controller.register(request(VALID_BODY), res, captureNext());

  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, 'EMAIL_DELIVERY_FAILED');
  assert.equal(res.body.verificationRequired, true);
  assert.equal(res.body.emailSent, false, 'a failed send is never reported as delivered');
  assert.equal(res.body.canResend, true);

  // Raw provider detail must not reach the user.
  assert(!/ETIMEDOUT|smtp|resend\.com|465/i.test(res.body.message));

  // The account and its confirmation record are kept: no delete, and the code was stored
  // before the send so the resend path can recover a partial signup.
  assert.deepEqual(events, ['create-user', 'store-code', 'send']);
  assert(!events.includes('delete-code'));
});

test('retrying a partial signup never duplicates the account or takes over its password', async () => {
  const storedPassword = '$2a$10$storedhashthatmustnotchange';

  // First attempt: the account is created but the confirmation mail fails.
  const first = loadAuthController({
    existingUser: () => null,
    delivery: { ok: false, code: 'MAIL_TIMEOUT' },
  });
  const firstRes = response();
  await first.controller.register(request(VALID_BODY), firstRes, captureNext());
  assert.equal(firstRes.statusCode, 503);
  assert.equal(first.created.length, 1, 'the first attempt created the account');

  // Second attempt with a different password, against the now-pending account.
  const { controller, created, updates } = loadAuthController({
    existingUser: () => ({
      _id: '0123456789abcdef01234567',
      name: 'Test Learner',
      email: 'learner@example.com',
      isVerified: false,
      authProviders: ['password'],
      password: storedPassword,
    }),
  });

  const retry = response();
  await controller.register(
    request({ ...VALID_BODY, password: 'Attacker!Pass', confirmPassword: 'Attacker!Pass' }),
    retry,
    captureNext()
  );

  assert.equal(retry.statusCode, 409);
  assert.equal(retry.body.code, 'ACCOUNT_EXISTS_PENDING');
  assert.equal(retry.body.verificationRequired, true);
  assert.equal(retry.body.canResend, true);
  assert.equal(retry.body.emailSent, false);
  // A pending account is never signed in, duplicated or rewritten by an unauthenticated retry.
  assert.equal(retry.body.access_token, undefined);
  assert.equal(retry.body.refresh_token, undefined);
  assert.equal(created.length, 0, 'no second account is created');
  assert.equal(updates.length, 0, 'the existing account is not modified');
  assert.equal(storedPassword, '$2a$10$storedhashthatmustnotchange');
});

test('a concurrent duplicate submission is answered with the pending state instead of a second account', async () => {
  const duplicate = Object.assign(new Error('E11000 duplicate key error'), { code: 11000 });
  const { controller } = loadAuthController({ existingUser: () => null, createError: duplicate });

  const res = response();
  await controller.register(request(VALID_BODY), res, captureNext());

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.code, 'ACCOUNT_EXISTS_PENDING');
  assert.equal(res.body.canResend, true);
});

test('a confirmed account cannot be re-registered, and a Google account is never converted', async () => {
  const verified = loadAuthController({
    existingUser: () => ({ _id: '1', isVerified: true, authProviders: ['password'], email: 'learner@example.com' }),
  });

  await assert.rejects(
    () => verified.controller.register(request(VALID_BODY), response(), captureNext()),
    (err) => err.statusCode === 400 && err.code === 'ACCOUNT_EXISTS'
  );

  const googleOnly = loadAuthController({
    existingUser: () => ({ _id: '1', isVerified: true, authProviders: ['google'], email: 'learner@example.com' }),
  });

  await assert.rejects(
    () => googleOnly.controller.register(request(VALID_BODY), response(), captureNext()),
    (err) => err.statusCode === 400 && err.code === 'ACCOUNT_USES_GOOGLE'
  );
});

test('registration validates input before touching the database', async () => {
  for (const body of [
    {},
    { ...VALID_BODY, email: '   ' },
    { ...VALID_BODY, confirmPassword: 'different' },
  ]) {
    const { controller, events } = loadAuthController({ existingUser: () => null });
    await assert.rejects(
      () => controller.register(request(body), response(), captureNext()),
      (err) => err.statusCode === 400 && err.code === 'VALIDATION_FAILED'
    );
    assert.deepEqual(events, [], 'no write happens for an invalid submission');
  }
});

/* ------------------------------------------------------- resend / enumeration safety */

test('resend answers identically for unknown, verified, Google-only and pending addresses', async () => {
  const message = async (existingUser, options = {}) => {
    const { controller } = loadAuthController({ existingUser: () => existingUser, ...options });
    const res = response();
    await controller.resendVerification(request({ email: 'learner@example.com' }), res, captureNext());
    return res;
  };

  const unknown = await message(null);
  const verified = await message({ _id: '1', isVerified: true, authProviders: ['password'], name: 'A', email: 'learner@example.com' });
  const googleOnly = await message({ _id: '1', isVerified: true, authProviders: ['google'], name: 'A', email: 'learner@example.com' });

  assert.equal(unknown.statusCode, 200);
  assert.equal(verified.statusCode, 200);
  assert.equal(googleOnly.statusCode, 200);
  assert.equal(unknown.body.message, verified.body.message);
  assert.equal(verified.body.message, googleOnly.body.message);
  assert.deepEqual(Object.keys(unknown.body), Object.keys(verified.body));
});

test('resend issues a new single-use code for a genuinely pending account', async () => {
  let stored;
  const { controller, events } = loadAuthController({
    existingUser: () => ({ _id: '1', isVerified: false, authProviders: ['password'], name: 'A', email: 'learner@example.com' }),
    onStoreCode: (filter, update) => { stored = update; },
  });

  const res = response();
  await controller.resendVerification(request({ email: 'learner@example.com' }), res, captureNext());

  assert.equal(res.statusCode, 200);
  assert.deepEqual(events, ['store-code', 'send']);
  assert.match(stored.code, /^\d{6}$/);
  assert.equal(stored.attempts, 0, 'attempts are reset with the new code');
});

/* -------------------------------------------------------------- verification lifecycle */

function pendingVerification(overrides = {}) {
  return {
    _id: 'verification-1',
    userId: '0123456789abcdef01234567',
    email: 'learner@example.com',
    code: '123456',
    attempts: 0,
    expiresAt: new Date(Date.now() + 60_000),
    ...overrides,
  };
}

test('an expired confirmation code is refused and never verifies the account', async () => {
  let updated = false;
  const { controller } = loadAuthController({
    verificationRecord: () => pendingVerification({ expiresAt: new Date(Date.now() - 1000) }),
    onUpdateUser: () => { updated = true; },
  });

  await assert.rejects(
    () => controller.verifyEmail(request({ email: 'learner@example.com', otp: '123456' }), response(), captureNext()),
    (err) => err.statusCode === 400 && err.code === 'VERIFICATION_EXPIRED'
  );
  assert.equal(updated, false, 'the account stays unverified after the code expires');
});

test('a confirmation code is single use and cannot confirm a second time', async () => {
  let record = pendingVerification();
  const deleted = [];
  const { controller } = loadAuthController({
    verificationRecord: () => record,
    onDeleteCode: (filter) => { deleted.push(filter); record = null; },
    updatedUser: { _id: '0123456789abcdef01234567', name: 'Test', email: 'learner@example.com', role: 'user' },
  });

  const res = response();
  await controller.verifyEmail(request({ email: 'learner@example.com', otp: '123456' }), res, captureNext());

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.message, 'Email confirmed successfully.');
  assert.equal(typeof res.body.access_token, 'string', 'a confirmed account is signed in');
  assert.equal(res.body.refresh_token && res.body.refresh_token.split('.').length, 3);
  assert.equal(deleted.length, 1, 'the code is consumed on success');

  // The consumed code no longer exists, so replaying it fails.
  await assert.rejects(
    () => controller.verifyEmail(request({ email: 'learner@example.com', otp: '123456' }), response(), captureNext()),
    (err) => err.statusCode === 400 && err.code === 'VERIFICATION_EXPIRED'
  );
});

test('a wrong confirmation code is counted and refused', async () => {
  const { controller, events } = loadAuthController({
    verificationRecord: () => pendingVerification(),
  });

  await assert.rejects(
    () => controller.verifyEmail(request({ email: 'learner@example.com', otp: '000000' }), response(), captureNext()),
    (err) => err.statusCode === 400 && err.code === 'VERIFICATION_CODE_INVALID'
  );
  assert(events.includes('increment-attempts'), 'a failed attempt is recorded for throttling');
});

test('a malformed confirmation code is rejected before any lookup', async () => {
  const { controller, events } = loadAuthController({ verificationRecord: () => pendingVerification() });

  for (const otp of ['', '12345', 'abcdef', '1234567']) {
    await assert.rejects(
      () => controller.verifyEmail(request({ email: 'learner@example.com', otp }), response(), captureNext()),
      (err) => err.statusCode === 400 && err.code === 'VALIDATION_FAILED'
    );
  }
  assert.deepEqual(events, []);
});

/* --------------------------------------------------------------- Google backend config */

test('missing Google client configuration never verifies a credential and never uses a placeholder', async () => {
  const next = captureNext();
  const { controller } = loadAuthController({ googleClient: null, googleClientId: null });

  await controller.googleAuthDirect(request({ credential: 'header.payload.signature' }), response(), next);

  assert.equal(next.calls.length, 1);
  assert.equal(next.calls[0].statusCode, 503);
  assert.equal(next.calls[0].code, 'GOOGLE_NOT_CONFIGURED');
  assert(!/client.?id/i.test(next.calls[0].message), 'the failure message exposes no configuration detail');
});

test('the Google verifier is only constructed for a real Web client ID', () => {
  const constructed = [];

  const loadGoogleClient = (clientId) => load('utils/googleClient.ts', {
    './envalid': { GOOGLE_CLIENT_ID: clientId },
    'google-auth-library': {
      OAuth2Client: class {
        constructor(id) { constructed.push(id); this.id = id; }
        verifyIdToken() { throw new Error('not called during configuration checks'); }
      },
    },
  }, { './googleClientId': 'utils/googleClientId.ts' });

  for (const placeholder of [undefined, '', 'missing-client-id', 'AIzaSyD-1234567890abcdefghijklmnop', 'nowscripts.in']) {
    const mod = loadGoogleClient(placeholder);
    assert.equal(mod.getGoogleClient(), null, `refused: ${placeholder}`);
    assert.equal(mod.getGoogleClientId(), null, `refused: ${placeholder}`);
  }
  assert.deepEqual(constructed, [], 'no verifier is ever built from a placeholder or non-Web credential');

  const valid = loadGoogleClient('123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com');
  assert.equal(valid.getGoogleClientId(), '123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com');
  assert(valid.getGoogleClient(), 'a real Web client ID produces a verifier');
  assert.deepEqual(constructed, ['123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com']);

  // The verifier is memoised rather than rebuilt per request.
  const again = valid.getGoogleClient();
  assert.equal(again, valid.getGoogleClient());
  assert.equal(constructed.length, 1);
});

test('a Google credential is verified against the configured client ID as audience', async () => {
  const audiences = [];
  const verified = { email: 'Learner@Example.com', email_verified: true, name: 'Test Learner' };

  const { controller } = loadAuthController({
    googleClientId: '123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',
    googleClient: {
      verifyIdToken: async (options) => {
        audiences.push(options.audience);
        assert.equal(options.idToken, 'header.payload.signature');
        return { getPayload: () => verified };
      },
    },
    existingUser: () => ({
      _id: '0123456789abcdef01234567',
      name: 'Test Learner',
      email: 'learner@example.com',
      role: 'user',
      authProviders: ['google'],
      isVerified: true,
      isActive: true,
      toObject() { return this; },
    }),
    env: {},
  });

  const res = response();
  await controller.googleAuthDirect(request({ credential: 'header.payload.signature' }), res, captureNext());

  assert.deepEqual(audiences, ['123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com']);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.email, 'learner@example.com', 'the Google address is normalised');
  assert.equal(typeof res.body.access_token, 'string');
  assert.equal(typeof res.body.refresh_token, 'string');
});

test('an unverified Google address and a failed verification are both refused', async () => {
  const base = {
    googleClientId: '123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com',
  };

  const unverifiedEmail = loadAuthController({
    ...base,
    googleClient: { verifyIdToken: async () => ({ getPayload: () => ({ email: 'a@example.com', email_verified: false }) }) },
  });
  const first = captureNext();
  await unverifiedEmail.controller.googleAuthDirect(request({ credential: 'x.y.z' }), response(), first);
  assert.equal(first.calls[0].statusCode, 401);
  assert.equal(first.calls[0].code, 'GOOGLE_EMAIL_UNVERIFIED');

  const rejected = loadAuthController({
    ...base,
    googleClient: { verifyIdToken: async () => { throw new Error('Wrong recipient, payload audience mismatch'); } },
  });
  const second = captureNext();
  await rejected.controller.googleAuthDirect(request({ credential: 'x.y.z' }), response(), second);
  assert.equal(second.calls[0].statusCode, 401);
  assert.equal(second.calls[0].code, 'GOOGLE_VERIFICATION_FAILED');
});

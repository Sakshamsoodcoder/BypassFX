const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.TRUST_PROXY = '1';
process.env.JWT_SECRET = 'test-jwt-secret-rate-limiter';

// Stub DB / Mongoose models before loading server so tests run without MongoDB
const db = require('../config/db');
db.isDBConnected = () => true;
db.connectDB = async () => {};

const User = require('../models/User.model');
const Conversion = require('../models/Conversion.model');

const mockUsers = new Map([
  [
    'alice@example.test',
    {
      _id: 'user-alice-1',
      id: 'user-alice-1',
      name: 'Alice',
      email: 'alice@example.test',
      passwordHash: '$2a$12$mockhash',
      matchPassword: async (pw) => pw === 'CorrectPass123!',
      toPublicJSON() {
        return { id: this._id, name: this.name, email: this.email };
      },
      toObject() {
        return { _id: this._id, id: this._id, name: this.name, email: this.email };
      }
    }
  ],
  [
    'bob@example.test',
    {
      _id: 'user-bob-2',
      id: 'user-bob-2',
      name: 'Bob',
      email: 'bob@example.test',
      passwordHash: '$2a$12$mockhash',
      matchPassword: async (pw) => pw === 'CorrectPass123!',
      toPublicJSON() {
        return { id: this._id, name: this.name, email: this.email };
      },
      toObject() {
        return { _id: this._id, id: this._id, name: this.name, email: this.email };
      }
    }
  ]
]);

User.findOne = (query) => {
  const email = query?.email;
  const matched = email ? mockUsers.get(email) || null : null;
  const promise = Promise.resolve(matched);
  promise.select = () => Promise.resolve(matched);
  return promise;
};

User.findById = (id) => {
  let matched = null;
  for (const u of mockUsers.values()) {
    if (u._id === id || u.id === id) {
      matched = u;
      break;
    }
  }
  return {
    select: async () => matched
  };
};

Conversion.find = () => {
  const chain = {
    sort: () => chain,
    skip: () => chain,
    limit: () => chain,
    lean: async () => []
  };
  return chain;
};
Conversion.countDocuments = async () => 0;
Conversion.aggregate = async () => [];

const app = require('../server');
const SlidingWindowStore = require('../middleware/slidingWindowStore');
const rateLimiter = require('../middleware/rateLimiter');

let server;
let baseUrl;

async function request(path, { method = 'GET', headers = {}, body } = {}) {
  const reqHeaders = { ...headers };
  let payload;
  if (body !== undefined) {
    payload = JSON.stringify(body);
    reqHeaders['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: reqHeaders,
    body: payload
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // Non-JSON response
  }
  return { status: res.status, headers: res.headers, body: json };
}

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('rateLimiter exports replace legacy apiLimiter/authLimiter with dedicated limiters', () => {
  assert.equal(rateLimiter.apiLimiter, undefined);
  assert.equal(rateLimiter.authLimiter, undefined);

  for (const name of [
    'loginIpLimiter',
    'loginAccountLimiter',
    'signupLimiter',
    'forgotIpLimiter',
    'forgotAccountLimiter',
    'resetLimiter',
    'googleLimiter',
    'userLimiter',
    'publicApiLimiter'
  ]) {
    assert.equal(typeof rateLimiter[name], 'function', `${name} should be exported`);
  }
});

test('SlidingWindowStore rolls windows, weights previous window, decrements, resets, and prunes idle keys', (t) => {
  const windowMs = 15 * 60 * 1000;
  t.mock.timers.enable({ apis: ['Date'], now: 0 });

  const store = new SlidingWindowStore();
  store.init({ windowMs });

  // Verify timer is unref'd when supported
  assert.ok(store._pruneTimer);

  // At t = 14:59, 5 hits in window [0, 15:00)
  t.mock.timers.setTime(14 * 60 * 1000 + 59 * 1000);
  for (let i = 1; i <= 5; i++) {
    const info = store.increment('k1');
    assert.equal(info.totalHits, i);
    assert.equal(info.resetTime.getTime(), windowMs);
  }

  // At t = 15:01 (1s into next window), previous=5 has weight (1 - 1000/900000)
  t.mock.timers.setTime(15 * 60 * 1000 + 1000);
  const rolled = store.increment('k1');
  assert.equal(rolled.totalHits, Math.ceil(1 + 5 * (1 - 1000 / windowMs)));
  assert.equal(rolled.resetTime.getTime(), 2 * windowMs);

  // Decrement removes the hit in current window
  store.decrement('k1');
  assert.equal(store.hits.get('k1').current, 0);

  // Still kept within 2 windows (windowStart = 900_000; at t = 44:59, diff = 1_799_000 <= 1_800_000)
  t.mock.timers.setTime(44 * 60 * 1000 + 59 * 1000);
  store._prune();
  assert.equal(store.hits.has('k1'), true);

  // Pruned after > 2 windows idle (at t = 45:01, diff = 1_801_000 > 1_800_000)
  t.mock.timers.setTime(45 * 60 * 1000 + 1000);
  store._prune();
  assert.equal(store.hits.has('k1'), false);

  store.increment('k2');
  store.resetKey('k2');
  assert.equal(store.hits.has('k2'), false);

  store.shutdown();
});

test('5 failed logins for alice@example.test -> 6th returns 429 across IPs; bob@example.test unaffected', async () => {
  // Use distinct X-Forwarded-For IPs so IP limit is not hit
  const variants = [
    'alice@example.test',
    '  Alice@Example.TEST  ',
    'ALICE@example.test',
    'alice@EXAMPLE.test',
    ' alice@example.test '
  ];

  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': `203.0.113.${10 + i}` },
      body: { email: variants[i], password: 'WrongPassword!' }
    });
    // Trimmed variants pass express-validator (401); leading/trailing whitespace fails validation (422),
    // and both count against the same normalised account key before validation.
    assert.ok(res.status === 401 || res.status === 422, `Attempt ${i + 1} should not be 429 (got ${res.status})`);
    assert.ok(res.headers.get('ratelimit'), 'draft-7 RateLimit header should be set');
    assert.ok(res.headers.get('ratelimit-policy'), 'draft-7 RateLimit-Policy header should be set');
    assert.equal(res.headers.get('x-ratelimit-limit'), null, 'legacyHeaders should be false');
  }

  // 6th attempt from a brand new IP must still be 429 by account limiter
  const blocked = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': '203.0.113.99' },
    body: { email: 'alice@example.test', password: 'WrongPassword!' }
  });
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, {
    success: false,
    message: 'Too many attempts. Please try again later.'
  });
  assert.ok(blocked.headers.get('retry-after'), 'Retry-After header must be set on 429');

  // bob@example.test is completely unaffected
  const bobRes = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': '203.0.113.99' },
    body: { email: 'bob@example.test', password: 'WrongPassword!' }
  });
  assert.equal(bobRes.status, 401);
});

test('Successful logins do not consume login account or IP budgets', async () => {
  const ip = '198.51.100.50';
  // Reset bob's account state from previous test via clean user email or resetKey
  rateLimiter.loginAccountLimiter.resetKey('acct:bob@example.test');

  for (let i = 0; i < 8; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: { email: 'bob@example.test', password: 'CorrectPass123!' }
    });
    assert.equal(res.status, 200, `Successful login #${i + 1} should succeed`);
  }

  // After 8 successful logins, bob still has full 5 failed-attempt budget
  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: { email: 'bob@example.test', password: 'WrongPassword!' }
    });
    assert.equal(res.status, 401, `Failed login #${i + 1} after successes should not be 429`);
  }

  const sixthFail = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': ip },
    body: { email: 'bob@example.test', password: 'WrongPassword!' }
  });
  assert.equal(sixthFail.status, 429);
});

test('Missing/invalid email falls back to IP key and malformed floods are limited before validation', async () => {
  const floodIp = '198.51.100.77';

  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': floodIp },
      body: { email: `not-an-email-${i}`, password: 'x' }
    });
    // Reaches express-validator -> 422 (counted as failed)
    assert.equal(res.status, 422);
  }

  // 6th malformed attempt with missing email from same IP hits IP fallback (limit 5)
  const blocked = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': floodIp },
    body: { password: 'x' }
  });
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, {
    success: false,
    message: 'Too many attempts. Please try again later.'
  });
});

test('Sliding window rejects second batch across 15:00 boundary (5 hits at t=14:59, 5 at t=15:01)', async (t) => {
  const email = 'sliding@example.test';
  rateLimiter.loginAccountLimiter.resetKey(`acct:${email}`);

  t.mock.timers.enable({ apis: ['Date'], now: 14 * 60 * 1000 + 59 * 1000 });

  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': `192.0.2.${10 + i}` },
      body: { email, password: 'WrongPassword!' }
    });
    assert.equal(res.status, 401, `t=14:59 hit #${i + 1} should be allowed`);
  }

  // Cross the 15-minute boundary to t = 15:01
  t.mock.timers.setTime(15 * 60 * 1000 + 1 * 1000);

  let rejected = 0;
  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      headers: { 'X-Forwarded-For': `192.0.2.${20 + i}` },
      body: { email, password: 'WrongPassword!' }
    });
    if (res.status === 429) rejected += 1;
  }

  assert.ok(rejected >= 4, `Expected second batch at t=15:01 to be mostly rejected, got ${rejected}/5`);
});

test('Per-route isolation: exhausting signup does not block login or forgot-password', async () => {
  const ip = '198.51.100.120';

  for (let i = 0; i < 5; i++) {
    const res = await request('/api/auth/signup', {
      method: 'POST',
      headers: { 'X-Forwarded-For': ip },
      body: { name: 'Bad', email: 'bad', password: 'short' }
    });
    assert.equal(res.status, 422);
  }

  const signupBlocked = await request('/api/auth/signup', {
    method: 'POST',
    headers: { 'X-Forwarded-For': ip },
    body: { name: 'Bad', email: 'bad', password: 'short' }
  });
  assert.equal(signupBlocked.status, 429);

  // Login from the exact same IP is unaffected
  const loginRes = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-Forwarded-For': ip },
    body: { email: 'fresh-user@example.test', password: 'WrongPassword!' }
  });
  assert.equal(loginRes.status, 401);

  // Forgot-password from the exact same IP is unaffected
  const forgotRes = await request('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'X-Forwarded-For': ip },
    body: { email: 'fresh-user@example.test' }
  });
  assert.equal(forgotRes.status, 200);
});

test('forgotAccountLimiter limits to 3/hr per email across IPs without revealing account existence', async () => {
  const target = 'unknown-or-known@example.test';
  const variants = [
    target,
    target.toUpperCase(),
    `  ${target}  `
  ];
  for (let i = 0; i < 3; i++) {
    const res = await request('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': `203.0.113.${150 + i}` },
      body: { email: variants[i] }
    });
    assert.ok(res.status === 200 || res.status === 422, `Attempt ${i + 1} should not be 429 (got ${res.status})`);
  }

  const blocked = await request('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'X-Forwarded-For': '203.0.113.199' },
    body: { email: target }
  });
  assert.equal(blocked.status, 429);
  assert.deepEqual(blocked.body, {
    success: false,
    message: 'Too many attempts. Please try again later.'
  });
});

test('resetLimiter (10/15min), googleLimiter (20/15min), and publicApiLimiter (100/15min) enforce per-route limits', async () => {
  const resetIp = '198.51.100.210';
  for (let i = 0; i < 10; i++) {
    const res = await request('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'X-Forwarded-For': resetIp },
      body: { email: 'nobody@example.test', resetToken: 'BADTOKEN', newPassword: 'NewPassword123!' }
    });
    assert.equal(res.status, 400);
  }
  const resetBlocked = await request('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'X-Forwarded-For': resetIp },
    body: { email: 'nobody@example.test', resetToken: 'BADTOKEN', newPassword: 'NewPassword123!' }
  });
  assert.equal(resetBlocked.status, 429);

  const googleIp = '198.51.100.211';
  for (let i = 0; i < 20; i++) {
    const res = await request('/api/auth/google', {
      method: 'POST',
      headers: { 'X-Forwarded-For': googleIp },
      body: {}
    });
    assert.equal(res.status, 400);
  }
  const googleBlocked = await request('/api/auth/google', {
    method: 'POST',
    headers: { 'X-Forwarded-For': googleIp },
    body: {}
  });
  assert.equal(googleBlocked.status, 429);

  const pubIp = '198.51.100.212';
  for (let i = 0; i < 100; i++) {
    const res = await request('/api/auth/google/config', {
      headers: { 'X-Forwarded-For': pubIp }
    });
    assert.equal(res.status, 200);
  }
  const pubBlocked = await request('/api/auth/google/config', {
    headers: { 'X-Forwarded-For': pubIp }
  });
  assert.equal(pubBlocked.status, 429);
});

test('Authenticated history requests from two users on one IP have independent budgets (300/15min)', async () => {
  const sharedIp = '198.51.100.200';
  const aliceToken = jwt.sign({ id: 'user-alice-1' }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const bobToken = jwt.sign({ id: 'user-bob-2' }, process.env.JWT_SECRET, { expiresIn: '1h' });

  // Exhaust Alice's 300-request budget from sharedIp
  for (let i = 0; i < 300; i++) {
    const res = await request('/api/history', {
      headers: {
        'X-Forwarded-For': sharedIp,
        Authorization: `Bearer ${aliceToken}`
      }
    });
    assert.equal(res.status, 200, `Alice history request #${i + 1} should succeed`);
  }

  // 301st request for Alice returns 429
  const aliceBlocked = await request('/api/history', {
    headers: {
      'X-Forwarded-For': sharedIp,
      Authorization: `Bearer ${aliceToken}`
    }
  });
  assert.equal(aliceBlocked.status, 429);
  assert.ok(aliceBlocked.headers.get('retry-after'));

  // Bob on the exact same IP is completely unaffected
  const bobHistory = await request('/api/history', {
    headers: {
      'X-Forwarded-For': sharedIp,
      Authorization: `Bearer ${bobToken}`
    }
  });
  assert.equal(bobHistory.status, 200);

  // /api/user/me shares userLimiter (Alice is already at limit on /api/user/me too; Bob is unaffected)
  const aliceMeBlocked = await request('/api/user/me', {
    headers: {
      'X-Forwarded-For': sharedIp,
      Authorization: `Bearer ${aliceToken}`
    }
  });
  assert.equal(aliceMeBlocked.status, 429);

  const bobMe = await request('/api/user/me', {
    headers: {
      'X-Forwarded-For': sharedIp,
      Authorization: `Bearer ${bobToken}`
    }
  });
  assert.equal(bobMe.status, 200);
});

test('/api/health is never rate limited', async () => {
  const ip = '198.51.100.250';
  for (let i = 0; i < 150; i++) {
    const res = await request('/api/health', {
      headers: { 'X-Forwarded-For': ip }
    });
    assert.equal(res.status, 200, `Health check #${i + 1} must never be rate-limited`);
  }
});


test('POST /api/auth/google rejects raw email payload without a Google token (400)', async () => {
  const res = await request('/api/auth/google', {
    method: 'POST',
    headers: { 'X-Forwarded-For': '198.51.100.240' },
    body: { email: 'alice@example.test', name: 'Spoofed', googleId: 'fake-id' }
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('DELETE /api/history/:id rejects malformed ObjectId (400) and PATCH /api/user/me rejects empty body (400)', async () => {
  const bobToken = jwt.sign({ id: 'user-bob-2' }, process.env.JWT_SECRET, { expiresIn: '1h' });

  const delRes = await request('/api/history/not-a-valid-object-id', {
    method: 'DELETE',
    headers: {
      'X-Forwarded-For': '198.51.100.241',
      Authorization: `Bearer ${bobToken}`
    }
  });
  assert.equal(delRes.status, 400);
  assert.equal(delRes.body.success, false);

  const patchRes = await request('/api/user/me', {
    method: 'PATCH',
    headers: {
      'X-Forwarded-For': '198.51.100.241',
      Authorization: `Bearer ${bobToken}`
    },
    body: {}
  });
  assert.equal(patchRes.status, 400);
  assert.equal(patchRes.body.success, false);
});

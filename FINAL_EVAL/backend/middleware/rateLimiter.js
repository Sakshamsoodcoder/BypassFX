/**
 * BypassFX — Rate Limiter Middleware
 * Per-route and per-account/per-user rate limiters with sliding-window counters
 * on sensitive auth endpoints.
 */

const rateLimit = require('express-rate-limit');
const { MemoryStore } = rateLimit;
const SlidingWindowStore = require('./slidingWindowStore');

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
const ONE_HOUR_MS = 60 * 60 * 1000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const rateLimitHandler = (req, res, _next, options) => {
  if (!res.getHeader('Retry-After')) {
    const resetTime = req.rateLimit?.resetTime;
    const retryAfter = resetTime
      ? Math.max(0, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
      : Math.ceil((options?.windowMs || FIFTEEN_MINUTES_MS) / 1000);
    res.setHeader('Retry-After', String(retryAfter));
  }
  res.status(429).json({
    success: false,
    message: 'Too many attempts. Please try again later.'
  });
};

const accountKeyGenerator = (req) => {
  const rawEmail = req.body && typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  if (rawEmail && EMAIL_REGEX.test(rawEmail)) {
    return `acct:${rawEmail}`;
  }
  return req.ip;
};

const commonOptions = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: rateLimitHandler
};

/** Login IP limiter: 20 failed attempts / 15 min per IP (sliding window) */
const loginIpLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 20,
  skipSuccessfulRequests: true,
  store: new SlidingWindowStore()
});

/** Login account limiter: 5 failed attempts / 15 min per normalized email or IP fallback (sliding window) */
const loginAccountLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 5,
  keyGenerator: accountKeyGenerator,
  skipSuccessfulRequests: true,
  store: new SlidingWindowStore()
});

/** Signup limiter: 5 attempts / hour per IP */
const signupLimiter = rateLimit({
  ...commonOptions,
  windowMs: ONE_HOUR_MS,
  limit: 5,
  store: new MemoryStore()
});

/** Forgot-password IP limiter: 5 attempts / hour per IP */
const forgotIpLimiter = rateLimit({
  ...commonOptions,
  windowMs: ONE_HOUR_MS,
  limit: 5,
  store: new MemoryStore()
});

/** Forgot-password account limiter: 3 attempts / hour per normalized email or IP fallback (sliding window) */
const forgotAccountLimiter = rateLimit({
  ...commonOptions,
  windowMs: ONE_HOUR_MS,
  limit: 3,
  keyGenerator: accountKeyGenerator,
  store: new SlidingWindowStore()
});

/** Reset-password limiter: 10 attempts / 15 min per IP (sliding window) */
const resetLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 10,
  store: new SlidingWindowStore()
});

/** Google auth limiter: 20 attempts / 15 min per IP */
const googleLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 20,
  store: new MemoryStore()
});

/** Authenticated user limiter: 300 requests / 15 min per user (mount AFTER protect) */
const userLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 300,
  keyGenerator: (req) => {
    const userId = req.user && (req.user.id || req.user._id);
    return userId ? `user:${userId}` : req.ip;
  },
  store: new MemoryStore()
});

/** Public unauthenticated API limiter: 100 requests / 15 min per IP, skipping /api/health */
const publicApiLimiter = rateLimit({
  ...commonOptions,
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 100,
  skip: (req) => {
    const pathOnly = (req.originalUrl || '').split('?')[0];
    return pathOnly === '/api/health' || `${req.baseUrl || ''}${req.path || ''}` === '/api/health';
  },
  store: new MemoryStore()
});

module.exports = {
  loginIpLimiter,
  loginAccountLimiter,
  signupLimiter,
  forgotIpLimiter,
  forgotAccountLimiter,
  resetLimiter,
  googleLimiter,
  userLimiter,
  publicApiLimiter
};

/**
 * BypassFX — Express Server (Phase 2 / Final Eval Entry Point)
 *
 * Start (dev):  npm run dev   (uses nodemon)
 * Start (prod): npm start
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');

const { connectDB, isDBConnected } = require('./config/db');
const { publicApiLimiter } = require('./middleware/rateLimiter');

const authRoutes    = require('./routes/auth.routes');
const userRoutes    = require('./routes/user.routes');
const historyRoutes = require('./routes/history.routes');

// ─── Validate Required Environment ────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test' && !process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is not set in environment variables.');
  process.exit(1);
}

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
if (require.main === module) {
  connectDB();
}

// ─── Express App Setup ────────────────────────────────────────────────────────
const app = express();

// Configure Express trust proxy from env (e.g. TRUST_PROXY=1)
const rawTrustProxy = process.env.TRUST_PROXY;
if (rawTrustProxy !== undefined && rawTrustProxy !== '') {
  if (rawTrustProxy === 'true') app.set('trust proxy', true);
  else if (rawTrustProxy === 'false') app.set('trust proxy', false);
  else if (/^\d+$/.test(rawTrustProxy)) app.set('trust proxy', Number(rawTrustProxy));
  else app.set('trust proxy', rawTrustProxy);
}

// Security headers with permissive CSP for flags, fonts, Google Identity Services, and chart libraries
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: [
        "'self'",
        "data:",
        "blob:",
        "https://flagcdn.com",
        "https://*.flagcdn.com",
        "https://images.unsplash.com",
        "https://lh3.googleusercontent.com",
        "https://*.googleusercontent.com"
      ],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        "https://cdn.jsdelivr.net",
        "https://cdnjs.cloudflare.com",
        "https://accounts.google.com",
        "https://accounts.google.com/gsi/client"
      ],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com",
        "https://accounts.google.com/gsi/style"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      frameSrc: [
        "'self'",
        "https://accounts.google.com"
      ],
      connectSrc: [
        "'self'",
        "https://api.frankfurter.dev",
        "https://api.frankfurter.app",
        "https://api.ipify.org",
        "https://accounts.google.com",
        "https://oauth2.googleapis.com",
        "https://www.googleapis.com"
      ]
    }
  },
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS — allow requests from the frontend origin
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,https://bypass-fx.vercel.app')
  .split(',')
  .map(o => o.trim().replace(/\/+$/, ''));

app.use(cors({
  origin: (origin, callback) => {
    // Allow Postman / curl / non-browser clients (no origin header)
    if (!origin) return callback(null, true);
    const normalized = origin.trim().replace(/\/+$/, '');
    const isDevLocal = process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized);
    if (isDevLocal || allowedOrigins.includes(normalized) || allowedOrigins.includes('*')) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} is not allowed`));
  },
  credentials: true
}));

// Request logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// Unauthenticated API rate limiter (auth routes; health check excluded)
app.use('/api/auth', publicApiLimiter);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/user',    userRoutes);
app.use('/api/history', historyRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'BypassFX API is running',
    version: '2.0.0',
    dbConnected: isDBConnected(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ─── Frontend Static Files ───────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '../frontend/dist'), {
  index: 'index.html',
  dotfiles: 'ignore'
}));

// ─── 404 Handler for API ─────────────────────────────────────────────────────
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `API route ${req.method} ${req.url} not found.` });
});

// ─── SPA Fallback ────────────────────────────────────────────────────────────
// React Router handles /rates, /profile, … on the client: serve index.html for any other GET
app.use((req, res, next) => {
  if (req.method !== 'GET') return next();
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'), (err) => err && next());
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n🚀 BypassFX API running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
    console.log(`   Health check → http://localhost:${PORT}/api/health\n`);
  });
}

module.exports = app;

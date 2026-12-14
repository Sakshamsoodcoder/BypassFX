# BypassFX — Currency Arbitrage & Smart Multi-Hop Route Finder (Final Evaluation)

BypassFX is a full-stack fintech web application that compares direct currency transfers against 2-hop and 3-hop liquidity paths across 36 currencies and 4 transfer providers (Wise, Revolut FX, Bank Wire, PayPal FX) to find the highest net payout.

---

## Tech Stack

- **Frontend (`frontend/`)**: React 19, React Router DOM 7, Chart.js 4, Vite 8
- **Backend (`backend/`)**: Node.js (`>=18`), Express 4, Mongoose 8 (MongoDB Atlas), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `express-validator`, `express-rate-limit` (with custom [`SlidingWindowStore`](backend/middleware/slidingWindowStore.js))
- **Market Data**: [Frankfurter API v1](https://api.frankfurter.dev/v1) with 15-minute `localStorage` caching and offline baseline cross-rate fallback

---

## Project Structure

```text
FINAL_EVAL/
├── package.json                 # Workspace helper scripts
├── README.md
├── backend/
│   ├── server.js                # Express app, Helmet CSP, CORS, rate limiters, SPA static serving
│   ├── config/db.js             # MongoDB Atlas connection + retry handler
│   ├── controllers/             # Auth, user profile, conversion history logic
│   ├── middleware/              # JWT auth guard + sliding-window rate limiters
│   ├── models/                  # Mongoose schemas (User, Conversion)
│   ├── routes/                  # /api/auth, /api/user, /api/history
│   ├── tests/rateLimiter.test.js# Automated API & rate-limiter tests (node:test)
│   └── .env.example
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── vercel.json              # SPA rewrite rules for Vercel deployment
    ├── .env.development         # Local dev API URL (http://localhost:5000)
    ├── .env.example
    ├── public/assets/
    └── src/
        ├── App.jsx              # Lazy-loaded routes + legacy .html redirects
        ├── context/             # AuthContext
        ├── data/                # 36 currencies, 9 hubs, 4 providers, baseline rates
        ├── hooks/               # useConverter, useRatesEngine, useProfile, usePageStyles
        ├── pages/               # Home, Live Rates, Login, Signup, Forgot Password, Profile
        ├── services/            # api.js, rates.js, arbitrage.js, marketData.js
        ├── components/          # UI modules (auth, common, home, layout, profile, rates)
        ├── styles/              # Page-scoped CSS stylesheets
        └── utils/               # Formatting, validation, profile analytics & CSV/JSON export
```

---

## Features

- **Multi-Hop Arbitrage Calculator (`/`)**: Evaluates direct provider quotes, 2-hop paths across 9 hub currencies (`USD`, `EUR`, `GBP`, `JPY`, `SGD`, `AED`, `AUD`, `CAD`, `CHF`), and 3-hop paths with per-leg percentage and fixed USD fees deducted.
- **Live Market Intelligence Studio (`/rates`)**: Interactive Chart.js visualization (`1H`, `24H`, `7D`, `1M`, `1Y`), simulated 2.5s tick stream + 20s Frankfurter sync, curve comparisons (Mid-Market vs Wise vs Bank Spread), and filterable corridor matrix.
- **Authentication & Security**:
  - Email/password signup & login with `bcryptjs` (12 salt rounds) and JWT (`Bearer` token).
  - Google Sign-In via Google Identity Services with server-side token verification.
  - Per-IP, per-account, and per-user sliding-window rate limiting on auth and API endpoints.
- **User Dashboard (`/profile`)**: Conversion statistics, activity heatmap, top currencies chart, unlockable achievement badges, filterable history with quick re-run, profile editor, and CSV/JSON statement export.

---

## Prerequisites

- **Node.js** `>= 18.0.0` and **npm**
- **MongoDB Atlas** cluster (or local MongoDB URI) with your current IP whitelisted in Network Access

---

## Environment Configuration

### 1. Backend (`FINAL_EVAL/backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Express port (defaults to `5000`) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random secret for signing JWTs |
| `JWT_EXPIRES_IN` | No | Token lifetime (defaults to `7d`) |
| `CORS_ORIGIN` | No | Comma-separated allowed frontend origins |
| `GOOGLE_CLIENT_ID` | No | Google OAuth 2.0 Client ID (enables server-side audience verification) |
| `TRUST_PROXY` | No | Set to `1` behind reverse proxies (e.g. Render) for accurate client IP rate limiting |

### 2. Frontend (`FINAL_EVAL/frontend/.env.*`)
- `.env.development` is preconfigured with `VITE_API_BASE_URL=http://localhost:5000` for local development.
- For separate-origin production builds (e.g., Vercel), set `VITE_API_BASE_URL` to your deployed backend base URL (no trailing slash).
- Optional: `VITE_RATES_API_BASE` overrides the Frankfurter API base URL (defaults to `https://api.frankfurter.dev/v1`).

---

## Running Locally

### 1. Install dependencies
From `FINAL_EVAL/`:

```bash
npm run install:backend
npm run install:frontend
```

### 2. Start in development mode (2 terminals)

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:backend
```

**Terminal 2 — React + Vite Frontend (`http://localhost:5173`):**
```bash
npm run dev:frontend
```

Open **`http://localhost:5173`**. Check backend health at **`http://localhost:5000/api/health`**.

### 3. Single-server production build (1 terminal)
Express can serve the built React app (`frontend/dist`) and `/api/*` from the same origin:

```bash
npm run build:frontend
npm run start:backend
```

---

## Testing & Verification

From `FINAL_EVAL/backend/`:

```bash
npm run lint   # Node syntax checks across all backend source files
npm test       # Runs tests/rateLimiter.test.js (stubs Mongoose; no DB required)
```

From `FINAL_EVAL/frontend/`:

```bash
npm run build  # Production Vite bundle check
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |
| `POST` | `/api/auth/signup` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password |
| `GET` | `/api/auth/google/config` | Public | Fetch configured `GOOGLE_CLIENT_ID` |
| `POST` | `/api/auth/google` | Public | Verify Google `idToken`/`credential` or `accessToken` and issue JWT |
| `POST` | `/api/auth/forgot-password` | Public | Issue a 15-minute reset token *(demo flow returns token in JSON)* |
| `POST` | `/api/auth/reset-password` | Public | Reset password using the issued reset token |
| `GET` | `/api/user/me` | JWT | Fetch profile and aggregated conversion stats |
| `PATCH` | `/api/user/me` | JWT | Update user `name` and/or `email` |
| `DELETE` | `/api/user/me` | JWT | Delete user account and conversion history |
| `GET` | `/api/history` | JWT | List paginated conversion history (`page`, `limit`) |
| `POST` | `/api/history` | JWT | Save a conversion (keeps latest 50 per user) |
| `DELETE` | `/api/history/:id` | JWT | Delete a specific conversion entry |
| `DELETE` | `/api/history` | JWT | Clear all conversion history for the user |

---

## Deployment Notes (Vercel + Render)

- **Frontend (Vercel)**:
  - Set **Root Directory** to `FINAL_EVAL/frontend` (Framework Preset: **Vite**).
  - [`frontend/vercel.json`](frontend/vercel.json) provides SPA rewrites so client routes like `/rates` and `/profile` resolve cleanly on refresh.
  - Set `VITE_API_BASE_URL` in Vercel Environment Variables to your deployed backend URL.
- **Backend (Render / Node Host)**:
  - Set **Root Directory** to `FINAL_EVAL/backend`, Build Command `npm install`, Start Command `npm start`.
  - Configure `MONGO_URI`, `JWT_SECRET`, `TRUST_PROXY=1`, and add your Vercel URL to `CORS_ORIGIN`.

> **Demo Notice**: The password-reset endpoint (`/api/auth/forgot-password`) returns the short-lived `resetToken` directly in the API response so the reset flow can be demonstrated without an SMTP/email server. Before exposing a live public deployment, replace this with email delivery.

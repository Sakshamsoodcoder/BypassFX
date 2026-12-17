<div align="center">

<img src="FINAL_EVAL/frontend/public/assets/logo.svg" alt="BypassFX Logo" width="76" />

# BypassFX

### *Currency Arbitrage & Smart Multi-Hop Route Finder*

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Frankfurter API](https://img.shields.io/badge/Rates-Frankfurter%20v1-16A34A?style=for-the-badge)](https://api.frankfurter.dev/v1)

**Find the highest-yielding path to convert and send money across borders — comparing direct transfers against 2-hop and 3-hop liquidity routes.**

[Overview](#overview) · [Project Milestones](#project-milestones) · [Features](#features) · [Architecture](#architecture) · [Quick Start](#quick-start-final_eval) · [API Reference](#api-reference) · [Deployment](#deployment)

</div>

---

## Overview

Traditional cross-border transfers often lose value to hidden FX spreads and fixed wire fees. **BypassFX** models currencies and transfer providers as a weighted graph: instead of blindly sending a direct corridor (such as `INR → EUR`), it evaluates **direct**, **2-hop** (via 9 major hub currencies), and **3-hop** routes with per-leg percentage and fixed fee deductions, then surfaces the path with the highest net payout.

### Live Deployment Links

- **Frontend (Vercel):** [https://bypass-fx.vercel.app](https://bypass-fx.vercel.app)
- **Backend API (Render):** [https://bypassfx-api.onrender.com](https://bypassfx-api.onrender.com) · ([API Health Check](https://bypassfx-api.onrender.com/api/health))

---

## Project Milestones

This repository tracks all three evaluation stages of BypassFX:

| Folder | Phase | Stack | Docs |
|---|---|---|---|
| [`FINAL_EVAL/`](FINAL_EVAL/) | **Final Evaluation (Active)** | React 19 + Vite 8 + Chart.js 4 frontend, Express 4 + Mongoose 8 + JWT + sliding-window rate limiter backend | [FINAL_EVAL/README.md](FINAL_EVAL/README.md) |
| [`CE-2/`](CE-2/) | Continuous Evaluation 2 | Vanilla HTML/CSS/JS frontend + Express + MongoDB + JWT API | [CE-2/README.md](CE-2/README.md) |
| [`CE-1/`](CE-1/) | Continuous Evaluation 1 | Static HTML/CSS/JS frontend + `json-server` (`db.json`) | [CE-1/README.md](CE-1/README.md) |

---

## Features (`FINAL_EVAL`)

- **Multi-Hop Arbitrage Engine**: Compares direct quotes across 4 providers (**Wise**, **Revolut FX**, **Bank Wire**, **PayPal FX**) against 2-hop routes (through `USD`, `EUR`, `GBP`, `JPY`, `SGD`, `AED`, `AUD`, `CAD`, `CHF`) and 3-hop paths across **36 currencies**.
- **Resilient Live Exchange Rates**: Fetches ECB rates from `https://api.frankfurter.dev/v1` with a 4-second timeout, 15-minute `localStorage` caching, and synthetic baseline cross-rate fallback when offline.
- **Live Market Intelligence Studio (`/rates`)**: Interactive Chart.js visualizations across `1H`, `24H`, `7D`, `1M`, and `1Y` timeframes, simulated 2.5s tick stream + 20s background sync, provider spread overlays, and filterable corridor matrix.
- **Authentication & Security**:
  - Email/password signup & login with `bcryptjs` (12 salt rounds) and JWT (`Bearer` auth).
  - Google Sign-In via Google Identity Services with server-side token verification.
  - Per-IP, per-account, and per-user rate limiting backed by an in-memory [`SlidingWindowStore`](FINAL_EVAL/backend/middleware/slidingWindowStore.js), plus Helmet CSP and CORS allowlisting.
- **User Profile & Analytics (`/profile`)**: Conversion stats, 10-week activity heatmap, top currencies bar chart, unlockable achievement badges, filterable conversion log (latest 50 per user in MongoDB), quick re-run, and CSV/JSON statement export.

---

## Architecture

```text
React 19 + Vite SPA (FINAL_EVAL/frontend)
  ├── Arbitrage & Market Engine (Frankfurter API v1 + 15m cache + offline fallback)
  ├── Chart.js Studio (/rates)
  └── REST Client (JWT Bearer Auth)
           │
           ▼
Express 4 REST API (FINAL_EVAL/backend)
  ├── Helmet CSP + CORS + Sliding-Window Rate Limiters
  ├── /api/auth/*     (Signup, Login, Google OAuth, Password Reset)
  ├── /api/user/*     (Profile & Aggregation Stats, Update, Delete)
  └── /api/history/*  (Paginated Conversion Log, Save, Delete, Clear)
           │
           ▼
MongoDB Atlas (Mongoose 8 — User & Conversion models)
```

---

## Quick Start (`FINAL_EVAL`)

### Prerequisites
- **Node.js** `>= 18.0.0` and **npm**
- **MongoDB Atlas** cluster (or local MongoDB) with your IP whitelisted in Network Access

### 1. Configure Environment Variables
Create `FINAL_EVAL/backend/.env` from [`FINAL_EVAL/backend/.env.example`](FINAL_EVAL/backend/.env.example):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/bypassfx?retryWrites=true&w=majority
JWT_SECRET=<long-random-hex-secret>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
GOOGLE_CLIENT_ID=
```

[`FINAL_EVAL/frontend/.env.development`](FINAL_EVAL/frontend/.env.development) is preconfigured with `VITE_API_BASE_URL=http://localhost:5000`.

### 2. Install Dependencies
```bash
cd FINAL_EVAL
npm run install:backend
npm run install:frontend
```

### 3. Run in Development Mode (2 terminals)

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd FINAL_EVAL
npm run dev:backend
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
cd FINAL_EVAL
npm run dev:frontend
```

Open **`http://localhost:5173`**. Verify backend + DB status at **`http://localhost:5000/api/health`**.

### 4. Single-Server Production Build (1 terminal)
Build the React app and let Express serve both `frontend/dist` and `/api/*` on port `5000`:
```bash
cd FINAL_EVAL
npm run build:frontend
npm run start:backend
```

### 5. Run Tests & Checks
```bash
npm --prefix FINAL_EVAL/backend run lint   # Syntax checks across all backend files
npm --prefix FINAL_EVAL/backend test       # 13 unit/integration tests (stubbed Mongoose)
npm --prefix FINAL_EVAL/frontend run build # Production Vite bundle
```

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & MongoDB connection status |
| `POST` | `/api/auth/signup` | Public | Register a new account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/auth/google/config` | Public | Return configured Google Client ID |
| `POST` | `/api/auth/google` | Public | Verify Google `idToken`/`credential` or `accessToken` and issue JWT |
| `POST` | `/api/auth/forgot-password` | Public | Issue a 15-minute reset token *(demo flow returns token in JSON)* |
| `POST` | `/api/auth/reset-password` | Public | Reset password with token |
| `GET` | `/api/user/me` | JWT | Profile details + aggregated conversion stats |
| `PATCH` | `/api/user/me` | JWT | Update name and/or email |
| `DELETE` | `/api/user/me` | JWT | Delete account and conversion history |
| `GET` | `/api/history` | JWT | List paginated conversion history (`page`, `limit`) |
| `POST` | `/api/history` | JWT | Save a conversion (capped at 50 entries per user) |
| `DELETE` | `/api/history/:id` | JWT | Delete one conversion entry |
| `DELETE` | `/api/history` | JWT | Clear all conversion history |

---

## Deployment

- **Frontend on Vercel**: Set **Root Directory** to `FINAL_EVAL/frontend` (Framework: **Vite**). [`FINAL_EVAL/frontend/vercel.json`](FINAL_EVAL/frontend/vercel.json) handles SPA routing rewrites. Set `VITE_API_BASE_URL` to your deployed backend URL.
- **Backend on Render / Node Host**: Set **Root Directory** to `FINAL_EVAL/backend`, Build Command `npm install`, Start Command `npm start`, and configure `MONGO_URI`, `JWT_SECRET`, `TRUST_PROXY=1`, and `CORS_ORIGIN`.

> **Disclaimer**: BypassFX is an educational and portfolio currency-routing simulator. No real financial transactions are executed.

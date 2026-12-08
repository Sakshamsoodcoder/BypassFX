# BypassFX — Currency Arbitrage & Smart Multi-Hop Route Finder

This repository is organized sequentially across all three project evaluation milestones:

## Repository Structure

```
Bypass-FX/
├── CE-1/          # Evaluation 1: Static HTML/CSS/JS Frontend + json-server (db.json)
├── CE-2/          # Evaluation 2: Decoupled Frontend + Express.js + MongoDB Atlas + JWT
├── FINAL_EVAL/    # Final Evaluation: React Frontend + Express.js + MongoDB Atlas
├── .gitignore
└── README.md
```

---

### 1. `CE-1/` — Continuous Evaluation 1 (Phase 1)
* Vanilla HTML/CSS/JS application backed by `json-server` and `db.json`.
* Run locally:
  ```bash
  cd CE-1
  npm start
  ```

### 2. `CE-2/` — Continuous Evaluation 2 (Phase 2)
* Decoupled `frontend/` and `backend/` architecture with Express.js REST API, MongoDB Atlas (Mongoose), bcryptjs password hashing, JWT authentication, and live conversion history.
* Run locally:
  ```bash
  cd CE-2
  npm run dev
  ```

### 3. `FINAL_EVAL/` — Final Evaluation (Phase 3 — React)
* Active workspace for migrating and building the **React** frontend inside `FINAL_EVAL/frontend/`, connected to the Express + MongoDB backend inside `FINAL_EVAL/backend/`.

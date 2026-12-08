# BypassFX — Final Evaluation (React + Express + MongoDB)

This folder contains the Final Evaluation workspace where the frontend is built using **React**.

## Folder Layout

```
FINAL_EVAL/
├── frontend/    # React application (to be initialized & developed here)
├── backend/     # Express.js + MongoDB + JWT REST API (configured for React / Vite CORS)
└── package.json # Workspace helper scripts
```

## Quick Start

1. **Install & run backend:**
   ```bash
   cd FINAL_EVAL/backend
   npm install
   npm run dev
   ```

2. **Initialize & run React frontend:**
   ```bash
   cd FINAL_EVAL/frontend
   npm create vite@latest . -- --template react
   npm install
   npm run dev
   ```

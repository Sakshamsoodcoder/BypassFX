# BypassFX — Final Evaluation Frontend (React + Vite)

React 19 + Vite 8 single-page application for BypassFX (`FINAL_EVAL`).

## Scripts

Run inside `FINAL_EVAL/frontend`:

```bash
npm install     # Install dependencies
npm run dev     # Start Vite dev server on http://localhost:5173
npm run build   # Build production bundle into dist/
npm run preview # Preview the production build locally
```

## Environment Variables

- `.env.development` sets `VITE_API_BASE_URL=http://localhost:5000` for local development with the Express backend.
- See `.env.example` for production configuration (`VITE_API_BASE_URL` and optional `VITE_RATES_API_BASE`).
- `vercel.json` is included for React Router SPA rewrites when deploying on Vercel.

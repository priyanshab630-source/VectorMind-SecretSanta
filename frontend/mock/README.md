# Mock API

Runs the frontend with no backend. Data lives in memory (`data.mjs`) and resets
when the server restarts.

## Option 1 - built in (default)

`.env.local` already sets `VITE_USE_MOCK=true`, so the mock is mounted inside
Vite itself:

```bash
npm install
npm run dev          # http://localhost:5173
npm run build && npm run preview   # mock also works in preview
```

## Option 2 - separate server (closer to the real setup)

```bash
npm run mock         # http://localhost:8000/api
VITE_USE_MOCK=false npm run dev
```

With `VITE_USE_MOCK=false`, Vite proxies `/api` to `localhost:8000`, which is
where your Python backend will run later.

## Accounts

Any email and password signs in (8+ characters). The seeded user is
Priyansha Bharti; every exchange she organises or joined is pre-filled, plus a
"Family" group you can join with code `FAM123`.

## Endpoints

Same paths and shapes as the real backend - see the header comment of each file
in `src/services/`. `mock/api.mjs` is the whole contract in one readable file.

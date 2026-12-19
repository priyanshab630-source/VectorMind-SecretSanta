# VectorMind — Secret Santa, Sorted

Amazon-styled Secret Santa web app: React frontend, FastAPI backend, AWS-ready.

```
VectorMind-SecretSanta/
├── frontend/     React 18 + Vite (JavaScript), mock API included
├── backend/      FastAPI + Cognito + DynamoDB + Lambda/API Gateway (SAM)
└── README.md
```

## Run the whole thing locally

```bash
# terminal 1 - backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000

# terminal 2 - frontend against the real API
cd frontend
npm install
VITE_USE_MOCK=false npm run dev
```

Or run the frontend alone against its built-in mock: `cd frontend && npm run dev`
(that is what `.env.local` does by default).

## Deploy

1. `cd backend && sam build && sam deploy --guided` → creates Cognito, DynamoDB,
   Lambda and the HTTP API, prints `ApiUrl`.
2. In Amplify Hosting: connect the repo, set the app root to `frontend`,
   build `npm run build`, output `dist`, and set
   `VITE_API_BASE_URL=<ApiUrl>` plus `VITE_USE_MOCK=false`.
3. Add the Amplify URL to the stack's `AllowedOrigin` parameter and redeploy.

## Architecture

```
React + Vite  →  API Gateway (Cognito JWT authorizer)  →  Lambda (FastAPI + Mangum)
                                ↘ Cognito (identity)      ↘ DynamoDB (one table)
                                                          ↘ Sarvam TTS (voice notes)
```

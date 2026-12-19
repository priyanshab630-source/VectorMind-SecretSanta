# Secret Santa API (FastAPI)

Backend for the Amazon Santa React frontend. Runs locally with **no AWS
account** (in-memory storage, own JWT), and on AWS with Cognito + DynamoDB +
Lambda + API Gateway.

```
backend/
├── app/
│   ├── main.py            FastAPI app, CORS, error mapping, Mangum handler
│   ├── config.py          env settings (API_PREFIX, AUTH_MODE, Sarvam, DynamoDB)
│   ├── routes/            auth, groups, preferences, assignments, addresses
│   ├── services/          business logic (matching, groups, voice, Sarvam)
│   ├── models/schemas.py  request models
│   ├── database/          repository interface + memory + DynamoDB backends
│   └── auth/              local JWT, Cognito, FastAPI dependency
├── infra/                 SAM template (Cognito, DynamoDB, Lambda, API Gateway)
├── tests/                 30 tests: algorithm, API flow, privacy, voice notes
├── requirements.txt
└── .env.example
```

## Run locally

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

- API: http://localhost:8000/api/... · docs: http://localhost:8000/docs
- Health: http://localhost:8000/health
- With `DYNAMODB_TABLE` empty everything lives in memory and resets on restart.

Point the frontend at it:

```bash
cd ../frontend
VITE_USE_MOCK=false npm run dev     # proxies /api to localhost:8000
```

## Tests

```bash
python3 -m pytest tests -q      # 30 passed
```

They cover: the matching algorithm (self-assignment, restrictions, sizes 3-12,
locked gifts on re-draw), auth, duplicate emails, 401s, create/join, duplicate
joins, draw preconditions, per-user privacy of wishlists and assignments,
restrictions, gift tracking, receipt confirmation, dropout re-draw keeping
purchased gifts, addresses, and voice notes (including the "must be delivered"
rule and the missing-key error).

## Endpoints

| Method | Path | Notes |
|---|---|---|
| POST | `/auth/register` | `{name,email,password}` → `{token,user}` |
| POST | `/auth/login` | → `{token,user}` |
| GET | `/auth/me` | current user |
| GET | `/groups` | `{items:[group]}` |
| POST | `/groups` | create, organiser becomes first member |
| POST | `/groups/join` | `{inviteCode}` |
| GET | `/groups/{id}` | details incl. members |
| PATCH | `/groups/{id}` | organiser only |
| DELETE | `/groups/{id}` | organiser only |
| GET | `/groups/{id}/participants` | members |
| DELETE | `/groups/{id}/members/{memberId}` | organiser only |
| POST | `/groups/{id}/draw` | never returns pairs |
| POST | `/groups/{id}/reassign` | keeps purchased/dispatched gifts |
| POST | `/groups/{id}/reveal` | optional identity reveal |
| GET/POST | `/groups/{id}/restrictions` | exclusions |
| DELETE | `/groups/{id}/restrictions/{rid}` | |
| GET/PUT | `/groups/{id}/preferences/me` | wishlist |
| GET | `/groups/{id}/assignment/me` | **only my recipient** |
| PATCH | `/groups/{id}/assignment/me/gift` | gift status |
| POST | `/groups/{id}/assignment/me/received` | receipt |
| POST | `/groups/{id}/assignment/me/voice-note` | Sarvam TTS, needs `DELIVERED` |
| GET | `/groups/{id}/assignment/me/voice-note` | own note, or the one addressed to me |
| POST | `/groups/{id}/assignment/me/voice-note/transcribe` | Sarvam STT (multipart) |
| GET/POST | `/addresses`, PATCH/DELETE `/addresses/{id}` | per user |

## Privacy rules enforced server-side

- No endpoint returns the assignment map; the organiser only sees status.
- `/assignment/me` is scoped to the caller's participant record.
- Delivery addresses appear only inside that giver's assignment payload.
- Wishlists are readable by their owner and by their assigned giver, nobody else.
- Every group route checks membership; admin-only routes check the ADMIN role.

## Voice notes (Sarvam)

Set `SARVAM_API_KEY` in `.env`. A giver can add a voice note only after marking
the gift `DELIVERED`; the text is spoken by Sarvam TTS (`bulbul:v3`) and stored
as base64 audio with the exchange. Without a key the endpoint answers 409 with a
clear message instead of pretending to work.

## Deploy

See [`infra/README.md`](infra/README.md) — `sam build && sam deploy --guided`.

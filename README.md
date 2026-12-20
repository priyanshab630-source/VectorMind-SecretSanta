# Secret Santa, Sorted

A web app that runs a complete Secret Santa exchange — create a group, invite people,
collect wishlists, draw names fairly, keep every assignment private, and track gifts
through to delivery.

Built as a hackathon project with a React frontend and a Python backend.

---

## Features

- **One account, many exchanges** — organise some, join others, no limits.
- **Fair, constraint-aware draw** — nobody draws themselves, excluded pairs are never
  matched, and everyone gives and receives exactly once.
- **Private assignments** — each person sees only their own recipient and that
  person's wishlist. The organiser never sees the pairs.
- **Wishlists that help** — gift ideas with links, priorities, sizes, things to avoid
  and a delivery address.
- **Gift tracking** — status moves from *not started* to *purchased*, *dispatched* and
  *delivered*, with receipt confirmation at the end.
- **Voice notes** — once a gift is delivered, the giver can attach a short spoken note
  in English, Hindi, Marathi, Tamil, Telugu or Bengali.
- **Dropout recovery** — a re-draw keeps gifts that were already bought or sent.
- **Works offline** — the frontend ships with a mock API, so the interface runs with no
  backend at all.

---

## Screens

| Screen | What it does |
|---|---|
| Home | Storefront-style landing page with the Christmas campaign and a Play button |
| Your groups | All exchanges you organise or joined, as candy-stripe cards |
| Group details | Members, date, budget, place, note, invite code, organiser controls |
| Create / edit exchange | Name, date and time, place, budget, note |
| Preferences | Gift ideas, sizes, things to avoid, delivery address |
| My assignment | Private reveal, recipient wishlist, gift status, voice note |
| Addresses | Saved delivery locations |
| Sign in / Register | Account access |

The interface is fully responsive: a phone-first layout that widens into a desktop
web layout with a top navigation bar and multi-column grids.

---

## Tech stack

**Frontend** — React 18, Vite, React Router, Axios, plain CSS (JavaScript)

**Backend** — Python 3.12, FastAPI, Pydantic

**Data and identity** — Amazon DynamoDB, Amazon Cognito

**Hosting** — AWS Lambda with API Gateway, AWS Amplify Hosting

**Speech** — Sarvam AI text-to-speech

---

## Project structure

```
.
├── frontend/            React application
│   ├── src/
│   │   ├── components/  shared, home, group and layout components
│   │   ├── pages/       one file per screen
│   │   ├── services/    API clients
│   │   ├── context/     authentication state
│   │   └── styles/      single stylesheet, both themes
│   └── mock/            mock API for offline development
└── backend/             FastAPI application
    ├── app/             routes, services, models, database, auth
    └── tests/           unit and API tests
```

---

## Run locally

### Frontend on its own

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The bundled mock API answers every request, so no backend
or cloud account is needed. Any email and an 8-character password will sign you in.

### Frontend with the real backend

```bash
# terminal 1
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000

# terminal 2
cd frontend
VITE_USE_MOCK=false npm run dev
```

---

## Tests

```bash
cd backend
python3 -m pytest tests -q
```

The suite covers the matching algorithm (self-assignment, exclusions, locked gifts on
a re-draw), authentication, group membership, privacy of wishlists and assignments,
gift tracking, receipt confirmation and the speech client.

---

## Privacy

Assignments and delivery addresses are protected by the backend, not hidden in the
interface. There is no request that returns the full list of pairs, and every group
request is checked against the caller's membership.

---

## Contributing

1. Create a branch for your change.
2. Keep the existing code style — JavaScript on the frontend, typed models on the backend.
3. Run the backend tests before opening a pull request.

---

## Future Enhancements

- Real-time notifications for gift status updates.
- Email invitations and exchange reminders.
- Enhanced gift recommendation system.
- Multi-currency budget support.
- More language options for voice notes.
- Deployment monitoring and analytics.

---

## License

Released for educational and demonstration purposes.

---

**[Amazon Santa — live app](https://vectormind-secretsanta.amplify.app/)**


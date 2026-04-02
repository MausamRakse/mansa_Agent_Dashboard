# Tabbly Custom Wrapper (FastAPI + React)

Full-stack custom wrapper for Tabbly Voice AI with:
- FastAPI backend for agent creation, call triggering, call status, logs, availability, and settings
- React + Vite frontend with Tailwind UI shell, multi-page routing, and toast-based UX feedback

## Project Structure

- `backend/` FastAPI service
- `frontend/` React app

## Backend Setup

1. Create virtual environment and install dependencies:
   - `cd backend`
   - `python3 -m venv .venv`
   - `source .venv/bin/activate`
   - `pip install -r requirements.txt`
2. Configure environment in `backend/.env`:
   - `TABBLY_API_KEY`
   - `TABBLY_ORG_ID`
   - `TABBLY_AGENT_ID`
   - `TABBLY_CALL_FROM_NUMBER`
   - `TABBLY_PHONE_NUMBER`
   - `CAL_API_KEY`
   - `CAL_EVENT_TYPE_ID`
3. Run API:
   - `uvicorn main:app --reload --port 8000`

## Frontend Setup

1. Install dependencies:
   - `cd frontend`
   - `npm install`
2. Optional frontend env:
   - Create `frontend/.env` with `VITE_API_BASE_URL=http://localhost:8000`
3. Run app:
   - `npm run dev`

## Implemented Routes (Backend)

- `POST /api/agents/create`
- `GET /api/agents`
- `POST /api/calls/trigger`
- `GET /api/calls/status/{call_id}`
- `GET /api/calls/logs`
- `GET /api/availability`
- `POST /api/settings`
- `GET /api/settings`

## Notes

- CORS is open for local development.
- Agent creation updates `TABBLY_AGENT_ID` directly in `backend/.env`.
- Send Call polls status every 15 seconds (up to 40 attempts).
- Transcript modal supports `Agent:` and `User:` bubble rendering.

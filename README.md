# Glamics — Next.js Frontend + Python FastAPI Backend

## Project Structure
- `frontend/` — Next.js 16 (App Router, TypeScript, Tailwind CSS v4, Motion)
- `backend/` — Python FastAPI REST API (`/api/v1/*`, Pydantic v2 schemas, CORS, OpenAPI `/docs`)

## Running Locally (Two Terminals)

### 1. Start Python FastAPI Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

### 2. Start Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. All `/api/v1/*` requests proxy seamlessly to FastAPI when `FASTAPI_URL` is running, with automatic server-side fallback in standalone preview environments.

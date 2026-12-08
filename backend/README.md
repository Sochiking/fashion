# Glamics Python FastAPI Backend

All e-commerce catalog filtering, cart calculations, promo code validation, checkout order processing, reviews, blog comments, store appointments, newsletter signups, and authentication live here.

## Quick Start

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## Connecting to Next.js

Set `FASTAPI_URL=http://127.0.0.1:8001` in your `.env.local` file at the project root.  
The Next.js `/api/v1/[...path]` route handler automatically forwards all typed API traffic to FastAPI and exposes interactive OpenAPI docs at `http://127.0.0.1:8001/docs`.

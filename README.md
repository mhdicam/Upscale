# Upscale - AI Image Upscaling Tool

AI-powered image upscaling tool using Real-ESRGAN.

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, TypeScript
- **Backend**: Python FastAPI, Celery, Redis
- **ML**: Real-ESRGAN (PyTorch)
- **Storage**: Cloudflare R2 (production) / Local (dev)

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- Redis

### 1. Install Dependencies

```bash
# Frontend
cd frontend && npm install

# Backend
cd backend && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
```

### 2. Start Redis

```bash
redis-server
```

### 3. Start Development

```bash
# Option A: One command
./start-dev.sh

# Option B: Manual
# Terminal 1 - Frontend
cd frontend && npm run dev

# Terminal 2 - Backend API
cd backend && uvicorn app.main:app --reload --port 8000

# Terminal 3 - Celery Worker
cd backend && celery -A app.core.queue worker --loglevel=info
```

# Backend & Celery
cd backend
source venv/bin/activate          # ← activate your virtualenv
pkill -f "uvicorn"                # stop any old FastAPI process
pkill -f "celery"                 # stop any old Celery worker

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 > /tmp/backend.log 2>&1 &
celery -A app.core.queue worker --loglevel=info > /tmp/celery.log 2>&1 &

# Verify the model loaded (check the backend logs for “Real‑ESRGAN model loaded successfully”).

# Test an upscale job again:
curl -s -X POST http://localhost:8000/api/upscale -F "file=@test.jpg" -F "scale=2" | python3 -m json.tool
# You should now see a job_id and, after a few seconds, a status of "done" with a result_url that returns the upscaled image.

# Re‑build the frontend (optional) if you want the latest UI changes:
cd frontend
npm run build   # (or npm run dev for hot‑reload while testing)

### 4. Open

- Frontend: http://localhost:3000
- API Docs: http://localhost:8000/docs

## Docker

```bash
docker-compose up
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

## Project Structure

```
upscale/
├── frontend/          # Next.js app
│   ├── app/          # Pages
│   ├── components/   # React components
│   └── lib/          # API client, hooks
├── backend/           # FastAPI app
│   ├── app/
│   │   ├── api/      # API routes
│   │   ├── core/     # Config, queue
│   │   ├── models/   # ML models
│   │   ├── services/ # Business logic
│   │   └── worker/   # Celery workers
│   └── requirements.txt
└── docker-compose.yml
```

## API Endpoints

- `POST /api/upscale` - Upload image for upscaling
- `GET /api/status/{job_id}` - Check job status
- `GET /api/result/{job_id}` - Download result
- `GET /health` - Health check

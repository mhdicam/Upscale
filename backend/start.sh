#!/bin/bash

# Start backend services
echo "Starting Redis..."
redis-server --daemonize yes

echo "Starting Celery worker..."
celery -A app.core.queue worker --loglevel=info &

echo "Starting FastAPI..."
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

#!/bin/bash

echo "🚀 Starting Upscale Dev Environment..."

# Check if redis is running
if ! redis-cli ping > /dev/null 2>&1; then
    echo "📦 Starting Redis..."
    redis-server --daemonize yes
else
    echo "✅ Redis already running"
fi

# Start backend in background
echo "🔧 Starting Backend..."
cd backend
celery -A app.core.queue worker --loglevel=info > ../celery.log 2>&1 &
CELERY_PID=$!
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Start frontend
echo "🎨 Starting Frontend..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Dev environment started!"
echo ""
echo "   Frontend:  http://localhost:3000"
echo "   Backend:   http://localhost:8000"
echo "   API Docs:  http://localhost:8000/docs"
echo ""
echo "   Logs:"
echo "     Frontend: tail -f frontend.log"
echo "     Backend:  tail -f backend.log"
echo "     Celery:   tail -f celery.log"
echo ""
echo "   Press Ctrl+C to stop all services"

# Trap to cleanup on exit
trap "kill $CELERY_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM

wait

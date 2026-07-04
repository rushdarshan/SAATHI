#!/usr/bin/env bash
set -euo pipefail

echo "Starting SAATHI dev environment..."

docker compose up -d postgres

cd backend
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "Frontend:  http://localhost:3000"
echo "Backend:   http://localhost:8000"
echo "Docs:      http://localhost:8000/docs"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait

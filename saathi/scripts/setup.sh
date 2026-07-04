#!/usr/bin/env bash
set -euo pipefail

cp -n .env.example .env || true

echo "=== Frontend ==="
cd frontend
npm install
cd ..

echo "=== Backend ==="
cd backend
pip install uv
uv sync
cd ..

echo "=== Agents ==="
cd agents
uv sync
cd ..

echo "Done. Edit .env with your secrets."

# SAATHI — AI Fintech Platform

SAATHI is a production-grade AI fintech application with strict separation between frontend, backend, and agent orchestration layers.

## Architecture

```
saathi/
├── frontend/       # Next.js + TypeScript
├── backend/        # FastAPI + PostgreSQL/pgvector
├── agents/         # LangGraph agent workflows
├── docker/         # Dockerfiles & infra config
└── scripts/        # Dev & CI helpers
```

## Quick Start

```bash
cp .env.example .env
docker compose up -d
```

Frontend: `http://localhost:3000`
Backend API: `http://localhost:8000`
API Docs: `http://localhost:8000/docs`

## Development

```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend
cd backend && uv sync && uv run uvicorn app.main:app --reload

# Agents
cd agents && uv sync
```

## Stack

| Layer    | Technology                |
| -------- | ------------------------- |
| Frontend | Next.js, TypeScript, Tailwind |
| Backend  | FastAPI, SQLAlchemy, pgvector |
| Agents   | LangGraph, LangChain      |
| Database | PostgreSQL + pgvector     |
| Infra    | Docker, Docker Compose    |

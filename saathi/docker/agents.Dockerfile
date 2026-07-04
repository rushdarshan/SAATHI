FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install uv
COPY agents/pyproject.toml .
RUN uv sync --no-dev

FROM python:3.12-slim
WORKDIR /app
RUN pip install uv
COPY --from=builder /app/.venv ./.venv
COPY agents/ /app/agents/
ENV PATH="/app/.venv/bin:$PATH"
RUN uv pip install --no-deps -e /app/agents/
CMD ["uvicorn", "agents.__main__:app", "--host", "0.0.0.0", "--port", "8101"]

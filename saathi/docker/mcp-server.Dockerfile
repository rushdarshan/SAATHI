FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install uv
COPY mcp-server/pyproject.toml .
RUN uv sync --no-dev

FROM python:3.12-slim
WORKDIR /app
COPY --from=builder /app/.venv ./.venv
COPY mcp-server/ .
ENV PATH="/app/.venv/bin:$PATH"
EXPOSE 8100
CMD ["uvicorn", "src.server:app", "--host", "0.0.0.0", "--port", "8100"]

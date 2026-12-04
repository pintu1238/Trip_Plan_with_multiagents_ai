#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Install Docker and retry."
  exit 1
fi

if [[ ! -f .env ]]; then
  if [[ -f .env.docker.example ]]; then
    cp .env.docker.example .env
    echo "Created .env from .env.docker.example — add API keys."
  else
    echo "Copy .env.example to .env and configure DATABASE_URL."
  fi
fi

echo "Starting Postgres..."
docker compose up -d db

echo "Waiting for healthy database..."
for _ in $(seq 1 30); do
  status=$(docker inspect --format='{{.State.Health.Status}}' tripmate-db 2>/dev/null || echo "")
  if [[ "$status" == "healthy" ]]; then
    break
  fi
  sleep 1
done

echo "Postgres ready: postgresql://tripmate:tripmate@localhost:5432/tripmate"
echo "Run: python app.py  |  cd frontend && npm run dev"
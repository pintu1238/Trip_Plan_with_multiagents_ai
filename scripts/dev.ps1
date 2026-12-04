# TripMate local dev helper (Windows PowerShell)
param(
    [switch]$DbOnly,
    [switch]$FullStack
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Test-Docker {
    try {
        docker version | Out-Null
        return $true
    } catch {
        return $false
    }
}

if (-not (Test-Docker)) {
    Write-Host "Docker is not running or not installed." -ForegroundColor Red
    Write-Host "Install Docker Desktop, then run this script again."
    exit 1
}

if (-not (Test-Path ".env")) {
    if (Test-Path ".env.docker.example") {
        Copy-Item ".env.docker.example" ".env"
        Write-Host "Created .env from .env.docker.example — add GROQ_API_KEY and other secrets." -ForegroundColor Yellow
    } else {
        Write-Host "Missing .env — copy .env.example to .env and set DATABASE_URL." -ForegroundColor Yellow
    }
}

Write-Host "Starting Postgres (docker compose)..." -ForegroundColor Cyan
docker compose up -d db

Write-Host "Waiting for database healthcheck..."
$retries = 30
while ($retries -gt 0) {
    $status = docker inspect --format='{{.State.Health.Status}}' tripmate-db 2>$null
    if ($status -eq "healthy") { break }
    Start-Sleep -Seconds 1
    $retries--
}
if ($retries -le 0) {
    Write-Host "Database did not become healthy in time. Check: docker compose logs db" -ForegroundColor Red
    exit 1
}

Write-Host "Postgres is ready at localhost:5432 (user/password/db: tripmate)" -ForegroundColor Green

if ($FullStack) {
    Write-Host "Starting API container (profile full)..." -ForegroundColor Cyan
    docker compose --profile full up -d --build api
    Write-Host "API: http://127.0.0.1:8000 — Frontend: cd frontend; npm run dev"
    exit 0
}

if ($DbOnly) {
    Write-Host "DB only. Run API: python app.py | Frontend: cd frontend; npm run dev"
    exit 0
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1) Ensure .env has DATABASE_URL=postgresql://tripmate:tripmate@localhost:5432/tripmate"
Write-Host "  2) Terminal A: python app.py"
Write-Host "  3) Terminal B: cd frontend; npm run dev"
Write-Host "  4) Open http://localhost:3000"
Write-Host ""
Write-Host "Optional: docker compose --profile full up -d --build  (API in Docker too)"
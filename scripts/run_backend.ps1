# EchoRevive AI - Backend Startup Script
# PowerShell script to start the FastAPI backend server

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting EchoRevive AI Backend" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if we're in the correct directory
$backendDir = "c:\Users\arpan\Downloads\echorevive ai\backend"
if (-not (Test-Path $backendDir)) {
    Write-Host "Error: Backend directory not found at $backendDir" -ForegroundColor Red
    exit 1
}

# Change to backend directory
Set-Location $backendDir

# Check if virtual environment exists
$venvPath = "venv"
if (-not (Test-Path $venvPath)) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv $venvPath
}

# Activate virtual environment
$activateScript = "$venvPath\Scripts\Activate.ps1"
if (Test-Path $activateScript) {
    . $activateScript
} else {
    Write-Host "Warning: Could not activate virtual environment" -ForegroundColor Yellow
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

# Copy .env.example to .env if .env doesn't exist
if (-not (Test-Path ".env") -and (Test-Path ".env.example")) {
    Write-Host "Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "Please update the .env file with your configuration" -ForegroundColor Yellow
}

# Create uploads directory if it doesn't exist
$uploadsDir = "uploads"
if (-not (Test-Path $uploadsDir)) {
    New-Item -ItemType Directory -Force -Path $uploadsDir
}

# Run the server
Write-Host "Starting FastAPI server..." -ForegroundColor Green
Write-Host "API will be available at: http://localhost:8000" -ForegroundColor Green
Write-Host "API Documentation: http://localhost:8000/api/docs" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
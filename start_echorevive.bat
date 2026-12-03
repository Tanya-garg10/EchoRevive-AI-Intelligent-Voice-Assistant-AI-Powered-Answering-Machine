@echo off
echo ========================================
echo Starting EchoRevive AI Application
echo ========================================
echo.

REM Check if required tools are installed
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Python not found!
    pause
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: npm not found!
    pause
    exit /b 1
)

echo û Python and npm are installed
echo.

REM Step 1: Start Backend on port 8080
echo [1/2] Starting Backend on port 8080...
echo.

REM Create a Python script to run backend
python -c "
from fastapi import FastAPI
import uvicorn
import threading
import time

app = FastAPI()

@app.get('/')
def root():
    return {'message': 'EchoRevive Backend API'}

@app.get('/health')
def health():
    return {'status': 'healthy', 'service': 'EchoRevive AI', 'port': 8080}

@app.get('/api/test')
def test():
    return {'test': 'success', 'backend': 'running'}

# Run in background thread
def run_server():
    uvicorn.run(app, host='0.0.0.0', port=8080)

thread = threading.Thread(target=run_server, daemon=True)
thread.start()

print('Backend server started on http://localhost:8080')
print('Health check: http://localhost:8080/health')
print('Test endpoint: http://localhost:8080/api/test')

# Keep running
try:
    while True:
        time.sleep(1)
except KeyboardInterrupt:
    print('Stopping backend...')
" > run_backend.py

start cmd /k "cd backend && python run_backend.py"

echo û Backend started in new window
echo.

REM Wait for backend to start
timeout /t 5 /nobreak >nul

REM Step 2: Start Frontend
echo [2/2] Starting Frontend...
echo.

REM Install frontend dependencies if needed
cd frontend
if not exist "node_modules" (
    echo Installing frontend dependencies...
    npm install
)

REM Start frontend
start cmd /k "cd frontend && npm run dev"

echo û Frontend started in new window
echo.

REM Display status
echo ========================================
echo APPLICATION STATUS:
echo ========================================
echo Backend:  http://localhost:8080/health
echo Frontend: http://localhost:3000
echo.
echo Test URLs:
echo - Backend health:   http://localhost:8080/health
echo - Backend test:     http://localhost:8080/api/test
echo - Frontend app:     http://localhost:3000
echo ========================================
echo.
echo Press any key to stop all services...
pause >nul

REM Cleanup
taskkill /f /im python.exe >nul 2>nul
taskkill /f /im node.exe >nul 2>nul

echo All services stopped.

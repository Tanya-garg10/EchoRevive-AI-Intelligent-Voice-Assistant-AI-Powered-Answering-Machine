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

echo � Python and npm are installed
echo.

REM Step 1: Start Backend on port 8000 (real FastAPI app)
echo [1/2] Starting Backend on port 8000...
echo.

cd backend
start cmd /k "cd backend && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo Backend started in new window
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

echo � Frontend started in new window
echo.

REM Display status
echo ========================================
echo APPLICATION STATUS:
echo ========================================
echo Backend:  http://localhost:8000/health
echo API docs: http://localhost:8000/api/docs
echo Frontend: http://localhost:5173
echo.
echo Test URLs:
echo - Backend health:   http://localhost:8000/health
echo - API docs:         http://localhost:8000/api/docs
echo - Frontend app:     http://localhost:5173
echo ========================================
echo.
echo Press any key to stop all services...
pause >nul

REM Cleanup
taskkill /f /im python.exe >nul 2>nul
taskkill /f /im node.exe >nul 2>nul

echo All services stopped.

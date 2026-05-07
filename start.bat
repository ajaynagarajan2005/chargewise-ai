@echo off
echo ============================================
echo   ChargeWise AI - BESCOM EV Command Center
echo ============================================

echo.
echo [1/2] Starting Python FastAPI backend...
start "ChargeWise Backend" cmd /k "cd /d "%~dp0backend" && pip install -r requirements.txt -q && python main.py"

echo.
echo [2/2] Starting React frontend...
timeout /t 3 /nobreak >nul
start "ChargeWise Frontend" cmd /k "cd /d "%~dp0frontend" && npm install && npm run dev"

echo.
echo ============================================
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo ============================================
echo.
pause

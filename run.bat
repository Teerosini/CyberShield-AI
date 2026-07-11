@echo off
title CyberShield AI - SOC Platform Control Panel
color 0B
cls

echo ========================================================================
echo   🛡️  CYBERSHIELD AI -- SOC SECURITY COMMAND ORCHESTRATOR
echo ========================================================================
echo   Network Intrusion Detection ^& Threat Intelligence Platform Launcher
echo   [Local Development ^& Simulation Mode]
echo ========================================================================
echo.

:: Step 1: Install Backend dependencies
echo [*] Step 1/4: Installing Express SOC Backend dependencies...
cd backend
call npm install --no-audit --no-fund
if %errorlevel% neq 0 (
    echo [x] ERROR: Node backend installation failed!
    pause
    exit /b %errorlevel%
)
cd ..
echo [+] Backend packages loaded.
echo.

:: Step 2: Install Frontend dependencies
echo [*] Step 2/4: Installing React SOC Frontend dependencies...
cd frontend
call npm install --no-audit --no-fund
if %errorlevel% neq 0 (
    echo [x] ERROR: Node frontend installation failed!
    pause
    exit /b %errorlevel%
)
cd ..
echo [+] Frontend packages loaded.
echo.

:: Step 3: Train Machine Learning Model
echo [*] Step 3/4: Triggering Python Random Forest threat predictor training...
cd ml-service
python train.py
if %errorlevel% neq 0 (
    echo.
    echo ========================================================================
    echo   ⚠️  WARNING: Python model training skipped or failed.
    echo   This is usually because python, pandas, or scikit-learn is not installed.
    echo   No worries! CyberShield AI is built with an automated local JS rules-based
    echo   ML simulation engine. The entire SOC Dashboard will run flawlessly!
    echo ========================================================================
    echo.
) else (
    echo [+] Machine Learning model trained and serialized successfully!
    echo [+] Sample network flow CSV dataset exported to NIDS/sample_network_traffic.csv.
)
cd ..
echo.

:: Step 4: Launching Platform Services in Parallel
echo [*] Step 4/4: Initializing CyberShield Platform Services...
echo [*] Spawning Flask ML Prediction Service (Port 5001)...
start "CyberShield AI - Python ML 5001" /min cmd /c "cd ml-service && python app.py"

echo [*] Spawning Node/Express Security Gateway (Port 5000)...
start "CyberShield AI - Express Server 5000" /min cmd /c "cd backend && npm start"

echo [*] Spawning Vite React SOC Web Dashboard (Port 5173)...
echo.
echo ========================================================================
echo   🚀 CYBERSHIELD AI PLATFORM IS BOOTING!
echo   - Frontend: http://localhost:5173
echo   - Backend:  http://localhost:5000
echo   - ML Server: http://localhost:5001
echo.
echo   Analyst Credentials:
echo   - Username: admin   ^| Email: admin@cybershield.ai   ^| Pass: admin123
echo   - Username: analyst ^| Email: analyst@cybershield.ai ^| Pass: user123
echo ========================================================================
echo.
timeout /t 5 >nul
cd frontend
call npm run dev
cd ..

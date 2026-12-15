@echo off
setlocal EnableExtensions
title VitaGuard AI - Local Launcher (Windows)

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"
cd /d "%ROOT_DIR%"

echo ========================================================
echo   TriNexus ^| VitaGuard AI - Local Launcher (Windows)
echo ========================================================
echo.

where npm >nul 2>&1
if errorlevel 1 goto :err_node

set "PY_CMD="
py -3.14 -c "import sys" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3.14" & goto :py_ready
py -3.13 -c "import sys" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3.13" & goto :py_ready
py -3.12 -c "import sys" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3.12" & goto :py_ready
py -3.11 -c "import sys" >nul 2>&1
if not errorlevel 1 set "PY_CMD=py -3.11" & goto :py_ready
where py >nul 2>&1
if not errorlevel 1 set "PY_CMD=py" & goto :py_ready
where python >nul 2>&1
if not errorlevel 1 set "PY_CMD=python" & goto :py_ready
goto :err_python

:py_ready
set "VENV_PY=%ROOT_DIR%\backend\venv\Scripts\python.exe"
if exist "%VENV_PY%" goto :check_py_pkgs
echo [1/4] Creating Python virtual environment in backend\venv ...
%PY_CMD% -m venv "%ROOT_DIR%\backend\venv"
if errorlevel 1 goto :err_venv

:check_py_pkgs
"%VENV_PY%" -c "import fastapi, uvicorn, sqlalchemy, sklearn, xgboost, pyotp, bcrypt" >nul 2>&1
if not errorlevel 1 goto :check_env
echo [2/4] Installing Python dependencies from backend\requirements.txt ...
"%VENV_PY%" -m pip install -r "%ROOT_DIR%\backend\requirements.txt"
if errorlevel 1 goto :err_pip

:check_env
if exist "%ROOT_DIR%\backend\.env" goto :check_node_modules
echo [3/4] Creating local backend\.env with generated signing key ...
"%VENV_PY%" -c "import secrets; from pathlib import Path; Path('backend/.env').write_text('VITAGUARD_ENV=development\nVITAGUARD_APPLY_PHASE2_SCHEMA=1\nCORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5173\nJWT_SECRET=' + secrets.token_urlsafe(48) + '\n', encoding='utf-8')"
if errorlevel 1 goto :err_env

:check_node_modules
if exist "%ROOT_DIR%\frontend\node_modules" goto :check_ports
echo [4/4] Installing frontend packages in frontend\node_modules ...
pushd "%ROOT_DIR%\frontend"
call npm install
if errorlevel 1 (
  popd
  goto :err_npm
)
popd

:check_ports
netstat -ano 2>nul | findstr /R /C:":8000 .*LISTENING" >nul 2>&1
if not errorlevel 1 goto :err_port_8000
netstat -ano 2>nul | findstr /R /C:":5173 .*LISTENING" >nul 2>&1
if not errorlevel 1 goto :err_port_5173

echo.
echo Starting VitaGuard AI locally...
echo   Backend API : http://127.0.0.1:8000
echo   Frontend UI : http://127.0.0.1:5173
echo.
echo Note: Research & screening-support prototype only (not medical diagnosis).
echo.

start "VitaGuard AI - API (127.0.0.1:8000)" cmd /k "cd /d "%ROOT_DIR%\backend" && set VITAGUARD_ENV=development && set VITAGUARD_APPLY_PHASE2_SCHEMA=1 && "%VENV_PY%" -m uvicorn app.main:app --host 127.0.0.1 --port 8000"
start "VitaGuard AI - Web (127.0.0.1:5173)" cmd /k "cd /d "%ROOT_DIR%\frontend" && npm run dev -- --host 127.0.0.1 --port 5173"

timeout /t 4 /nobreak >nul
start "" "http://127.0.0.1:5173/"
echo Browser opened at http://127.0.0.1:5173/
echo Keep the two server windows open while using VitaGuard AI.
endlocal
exit /b 0

:err_node
echo [ERROR] Node.js / npm was not found. Install Node.js LTS from https://nodejs.org and try again.
pause
exit /b 1

:err_python
echo [ERROR] Python 3.11-3.14 was not found. Install Python from https://www.python.org and try again.
pause
exit /b 1

:err_venv
echo [ERROR] Could not create backend\venv. Check your Python installation.
pause
exit /b 1

:err_pip
echo [ERROR] Could not install Python packages from backend\requirements.txt.
pause
exit /b 1

:err_env
echo [ERROR] Could not create backend\.env.
pause
exit /b 1

:err_npm
echo [ERROR] Could not install frontend packages via npm install.
pause
exit /b 1

:err_port_8000
echo [ERROR] Port 8000 is already in use. Close the previous server window and run start-local.bat again.
pause
exit /b 1

:err_port_5173
echo [ERROR] Port 5173 is already in use. Close the previous server window and run start-local.bat again.
pause
exit /b 1

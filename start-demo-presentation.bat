@echo off
setlocal
cd /d "%~dp0"

echo ============================================================================
echo   TriNexus - VitaGuard AI ^| SYNTHETIC PRESENTATION / DEMO ENVIRONMENT
echo   Mode            : ISOLATED OFFLINE STAGE PRESENTATION [SYNTHETIC DATA ONLY]
echo   Database Target : backend/presentation/vitaguard_presentation.db
echo   API Endpoint    : http://127.0.0.1:8015
echo   Web UI Endpoint : http://127.0.0.1:5175
echo   Phase 2 Schema  : VITAGUARD_APPLY_PHASE2_SCHEMA=1
echo   Internet Policy : Offline-safe [live pip/npm installs disabled]
echo ============================================================================
echo.

set "DEMO_PYTHON=%~dp0backend\venv\Scripts\python.exe"
set "DEMO_VITE_JS=%~dp0frontend\node_modules\vite\bin\vite.js"
set "DEMO_DB_REL=presentation/vitaguard_presentation.db"
set "DEMO_DB_ABS=%~dp0backend\presentation\vitaguard_presentation.db"
set "DEMO_API_URL=http://127.0.0.1:8015"
set "DEMO_WEB_URL=http://127.0.0.1:5175"

if not exist "%DEMO_PYTHON%" goto :ERR_NO_VENV

where node >nul 2>&1
if errorlevel 1 goto :ERR_NO_NODE

if not exist "%DEMO_VITE_JS%" goto :ERR_NO_NODE_MODULES

if not exist "%DEMO_DB_ABS%" goto :ERR_NO_DEMO_DB

echo [1/2] Checking ports 8000, 5173, 8015, and 5175 for conflicting sessions...
"%DEMO_PYTHON%" -c "import socket, sys; roles={8000:'standard/production API',5173:'standard/production Web UI',8015:'presentation API',5175:'presentation Web UI'}; busy=[p for p in (8000,5173,8015,5175) if (lambda s: (s.settimeout(0.25), s.connect_ex(('127.0.0.1', p)) == 0, s.close())[1])(socket.socket(socket.AF_INET, socket.SOCK_STREAM))]; [print(f'  [CONFLICT] Port {p} [{roles[p]}] is already occupied.') for p in busy]; print('  [OK] Ports 8000, 5173, 8015, and 5175 are clear.') if not busy else None; sys.exit(2 if busy else 0)"
if errorlevel 2 goto :ERR_PORT_CONFLICT
if errorlevel 1 goto :ERR_PORT_CHECK_FAILED

echo [2/2] Verifying offline Python dependencies and presentation DB isolation...
pushd "%~dp0backend"
set "VITAGUARD_DB_PATH=%DEMO_DB_REL%"
set "VITAGUARD_APPLY_PHASE2_SCHEMA=1"
set "CORS_ORIGINS=http://127.0.0.1:5175,http://localhost:5175"
set "VITE_API_BASE_URL=http://127.0.0.1:8015"
"%DEMO_PYTHON%" -c "import os, sys; from pathlib import Path; import fastapi, uvicorn, sqlalchemy, pydantic, jwt, bcrypt, pyotp, joblib, sklearn, xgboost, shap; target = Path(os.environ['VITAGUARD_DB_PATH']).resolve(); prod = (Path.cwd() / 'vitaguard.db').resolve(); expected = (Path.cwd() / 'presentation' / 'vitaguard_presentation.db').resolve(); assert target != prod, 'Refusing production DB'; assert target == expected and target.name == 'vitaguard_presentation.db', f'Unexpected DB target: {target}'; sys.path.insert(0, str(Path.cwd())); from app.main import _load_local_env; _load_local_env(); from app.security_config import signing_key; signing_key(); print('  [OK] Dependencies verified and presentation DB isolated:', target)"
if errorlevel 1 goto :ERR_PREFLIGHT
popd

echo.
echo Starting VitaGuard AI in SYNTHETIC PRESENTATION / DEMO MODE...
echo   Presentation API : http://127.0.0.1:8015  [DB: backend/presentation/vitaguard_presentation.db]
echo   Presentation Web : http://127.0.0.1:5175  [VITE_API_BASE_URL=http://127.0.0.1:8015]
echo   Credentials File : backend\presentation\DEMO_CREDENTIALS.local.txt [DO NOT SHOW ON SCREEN]
echo.

start "VitaGuard API [SYNTHETIC PRESENTATION DEMO - 127.0.0.1:8015]" /d "%~dp0backend" cmd /k "echo [SYNTHETIC PRESENTATION DEMO API] http://127.0.0.1:8015 ^| DB: presentation/vitaguard_presentation.db ^| VITAGUARD_APPLY_PHASE2_SCHEMA=1 && venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8015"
start "VitaGuard Web [SYNTHETIC PRESENTATION DEMO - 127.0.0.1:5175]" /d "%~dp0frontend" cmd /k "echo [SYNTHETIC PRESENTATION DEMO WEB] http://127.0.0.1:5175 -^> API http://127.0.0.1:8015 && node node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5175 --strictPort"
timeout /t 4 /nobreak >nul
start "" "http://127.0.0.1:5175/"
endlocal
exit /b 0

:ERR_NO_VENV
echo [ERROR] Python virtual environment not found at:
echo   %DEMO_PYTHON%
echo This offline presentation launcher does not create environments or run pip install.
echo Prepare backend\venv before the presentation and try again.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_NO_NODE
echo [ERROR] Node.js is not available on PATH.
echo Install Node.js before the presentation and try again.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_NO_NODE_MODULES
echo [ERROR] Frontend Vite dependencies not found at:
echo   %DEMO_VITE_JS%
echo This offline presentation launcher does not run npm install over venue Wi-Fi.
echo Prepare frontend\node_modules before the presentation and try again.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_NO_DEMO_DB
echo [ERROR] Synthetic presentation database not found at:
echo   %DEMO_DB_ABS%
echo Generate it offline first by running:
echo   backend\venv\Scripts\python.exe backend\scripts\seed_presentation.py
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_PORT_CONFLICT
echo.
echo [ABORTED] Conflicting process detected on one or more monitored ports [8000, 5173, 8015, 5175].
echo This launcher never terminates existing processes or reuses a running server.
echo Stop the previous VitaGuard or local dev session manually [close its terminal windows],
echo then run start-demo-presentation.bat again so the demo stays strictly isolated.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_PORT_CHECK_FAILED
echo.
echo [ERROR] Could not complete the local port conflict check.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

:ERR_PREFLIGHT
popd
echo.
echo [ERROR] Offline presentation preflight check failed.
echo Verify backend\venv packages and backend\.env signing key configuration.
if not defined VITAGUARD_NO_PAUSE pause
endlocal
exit /b 1

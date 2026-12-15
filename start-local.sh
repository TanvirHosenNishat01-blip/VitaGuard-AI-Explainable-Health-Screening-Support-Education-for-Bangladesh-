#!/usr/bin/env bash
set -euo pipefail

# TriNexus | VitaGuard AI — Local Launcher for Linux & macOS
# Works when double-clicked (via start-local.command on macOS or terminal launcher on Linux)
# or run directly from a terminal: ./start-local.sh

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"

echo "========================================================"
echo "  TriNexus | VitaGuard AI — Local Launcher (Linux/macOS)"
echo "========================================================"
echo

if ! command -v npm >/dev/null 2>&1; then
  echo "[ERROR] Node.js / npm was not found. Install Node.js LTS from https://nodejs.org and try again."
  read -r -p "Press Enter to close..." _ || true
  exit 1
fi

PY_BIN=""
for candidate in python3.14 python3.13 python3.12 python3.11 python3; do
  if command -v "$candidate" >/dev/null 2>&1; then
    PY_BIN="$candidate"
    break
  fi
done

if [ -z "$PY_BIN" ]; then
  echo "[ERROR] Python 3.11-3.14 was not found. Install Python 3 and try again."
  read -r -p "Press Enter to close..." _ || true
  exit 1
fi

VENV_PY="$ROOT_DIR/backend/venv/bin/python"
if [ ! -x "$VENV_PY" ]; then
  echo "[1/4] Creating Python virtual environment in backend/venv ($PY_BIN) ..."
  "$PY_BIN" -m venv "$ROOT_DIR/backend/venv"
fi

if ! "$VENV_PY" -c "import fastapi, uvicorn, sqlalchemy, sklearn, xgboost, pyotp, bcrypt" >/dev/null 2>&1; then
  echo "[2/4] Installing Python dependencies from backend/requirements.txt ..."
  "$VENV_PY" -m pip install -r "$ROOT_DIR/backend/requirements.txt"
fi

if [ ! -f "$ROOT_DIR/backend/.env" ]; then
  echo "[3/4] Creating local backend/.env with generated signing key ..."
  "$VENV_PY" -c "import secrets; from pathlib import Path; Path('backend/.env').write_text('VITAGUARD_ENV=development\nVITAGUARD_APPLY_PHASE2_SCHEMA=1\nCORS_ORIGINS=http://127.0.0.1:5173,http://localhost:5173\nJWT_SECRET=' + secrets.token_urlsafe(48) + '\n', encoding='utf-8')"
fi

if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
  echo "[4/4] Installing frontend packages in frontend/node_modules ..."
  (cd "$ROOT_DIR/frontend" && npm install)
fi

check_port() {
  local port="$1"
  if command -v lsof >/dev/null 2>&1 && lsof -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    return 0
  elif command -v ss >/dev/null 2>&1 && ss -ltn 2>/dev/null | grep -q ":${port} "; then
    return 0
  fi
  return 1
}

if check_port 8000; then
  echo "[ERROR] Port 8000 is already in use. Stop the existing server and run again."
  read -r -p "Press Enter to close..." _ || true
  exit 1
fi

if check_port 5173; then
  echo "[ERROR] Port 5173 is already in use. Stop the existing server and run again."
  read -r -p "Press Enter to close..." _ || true
  exit 1
fi

API_PID=""
WEB_PID=""
cleanup() {
  echo
  echo "Stopping VitaGuard AI local servers..."
  [ -n "$WEB_PID" ] && kill "$WEB_PID" 2>/dev/null || true
  [ -n "$API_PID" ] && kill "$API_PID" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

echo "Starting VitaGuard AI locally..."
echo "  Backend API : http://127.0.0.1:8000"
echo "  Frontend UI : http://127.0.0.1:5173"
echo "  Press Ctrl+C in this window to stop both servers."
echo

(
  cd "$ROOT_DIR/backend"
  VITAGUARD_ENV=development VITAGUARD_APPLY_PHASE2_SCHEMA=1 \
    "$VENV_PY" -m uvicorn app.main:app --host 127.0.0.1 --port 8000
) &
API_PID=$!

(
  cd "$ROOT_DIR/frontend"
  npm run dev -- --host 127.0.0.1 --port 5173
) &
WEB_PID=$!

sleep 4
if command -v open >/dev/null 2>&1; then
  open "http://127.0.0.1:5173/" >/dev/null 2>&1 || true
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://127.0.0.1:5173/" >/dev/null 2>&1 || true
fi

wait "$API_PID" "$WEB_PID"

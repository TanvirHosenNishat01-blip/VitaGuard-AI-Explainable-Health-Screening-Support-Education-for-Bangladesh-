#!/usr/bin/env bash
set -euo pipefail

# Double-click this file in macOS Finder to start VitaGuard AI locally.
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
exec bash "$ROOT_DIR/start-local.sh"

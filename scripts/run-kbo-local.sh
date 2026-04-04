#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cd "$ROOT_DIR"

echo "[1/2] Starting API server on http://localhost:4000 ..."
(
  cd server
  npm run dev
) &
SERVER_PID=$!

cleanup() {
  echo ""
  echo "Shutting down..."
  kill "$SERVER_PID" >/dev/null 2>&1 || true
}
trap cleanup EXIT INT TERM

sleep 2

echo "[2/2] Starting Expo web (offline) ..."
cd "$ROOT_DIR/app"
EXPO_OFFLINE=1 npm run web -- --offline

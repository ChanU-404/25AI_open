#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "[smoke] build server"
npm --prefix server run build >/dev/null

echo "[smoke] start server"
npm --prefix server run dev >/tmp/kbo-server.log 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" >/dev/null 2>&1 || true' EXIT INT TERM
sleep 3

echo "[smoke] hit APIs"
curl -fsS http://localhost:4000/api/kbo/games/today >/tmp/kbo-games.json
curl -fsS http://localhost:4000/api/kbo/standings >/tmp/kbo-standings.json
curl -fsS "http://localhost:4000/api/kbo/leaders?category=avg" >/tmp/kbo-leaders.json

printf "games: " && jq '.count' /tmp/kbo-games.json
printf "standings: " && jq '.items | length' /tmp/kbo-standings.json
printf "leaders(avg): " && jq '.items | length' /tmp/kbo-leaders.json

echo "[smoke] expo offline boot check"
timeout 10s npm --prefix app run web:offline >/tmp/kbo-web.log 2>&1 || true

if grep -q "Waiting on http://localhost:8081" /tmp/kbo-web.log; then
  echo "web: metro started (offline)"
else
  echo "web: metro start message not found"
  exit 1
fi

echo "[smoke] done"

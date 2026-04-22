#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

# Check deps
if ! command -v python3 &>/dev/null; then
  echo "ERROR: python3 not found" >&2; exit 1
fi
if ! command -v npm &>/dev/null; then
  echo "ERROR: npm not found" >&2; exit 1
fi

start_backend() {
  cd "$BACKEND_DIR"
  if [ ! -d .venv ]; then
    echo "[backend] Creating virtualenv..."
    python3 -m venv .venv
  fi
  source .venv/bin/activate
  pip install -q -r requirements.txt
  exec uvicorn main:app --host 0.0.0.0 --port 8000 --reload
}

start_frontend() {
  cd "$FRONTEND_DIR"
  if [ ! -d node_modules ]; then
    echo "[frontend] Installing packages..."
    npm install
  fi
  exec npm run dev
}

export -f start_backend start_frontend
export BACKEND_DIR FRONTEND_DIR

# ── tmux (side-by-side) ────────────────────────────────────────────────────────
if command -v tmux &>/dev/null; then
  SESSION="openmower-dev"
  tmux kill-session -t "$SESSION" 2>/dev/null || true
  tmux new-session -d -s "$SESSION" -x "$(tput cols)" -y "$(tput lines)"

  # Left pane: backend
  tmux send-keys -t "$SESSION" "bash -c start_backend" Enter

  # Right pane: frontend
  tmux split-window -h -t "$SESSION"
  tmux send-keys -t "$SESSION" "bash -c start_frontend" Enter

  # Balance panes and attach
  tmux select-layout -t "$SESSION" even-horizontal
  echo "Press CTRL+B then D to detach. Session: $SESSION"
  trap 'tmux kill-session -t "$SESSION" 2>/dev/null' EXIT INT TERM
  tmux attach-session -t "$SESSION"

# ── fallback: prefixed color output in one terminal ───────────────────────────
else
  # Colors
  CYAN='\033[0;36m'
  GREEN='\033[0;32m'
  RESET='\033[0m'

  # Start backend, prefix each line
  cd "$BACKEND_DIR"
  if [ ! -d .venv ]; then
    echo -e "${CYAN}[backend]${RESET} Creating virtualenv..."
    python3 -m venv .venv
  fi
  source .venv/bin/activate
  pip install -q -r requirements.txt
  deactivate

  # Launch both, pipe through prefix, capture PIDs
  (
    cd "$BACKEND_DIR"
    source .venv/bin/activate
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload 2>&1 \
      | while IFS= read -r line; do echo -e "${CYAN}[backend]${RESET} $line"; done
  ) &
  BACKEND_PID=$!

  (
    cd "$FRONTEND_DIR"
    [ ! -d node_modules ] && npm install
    npm run dev 2>&1 \
      | while IFS= read -r line; do echo -e "${GREEN}[frontend]${RESET} $line"; done
  ) &
  FRONTEND_PID=$!

  echo ""
  echo -e "  ${CYAN}[backend]${RESET}  → http://localhost:8000"
  echo -e "  ${GREEN}[frontend]${RESET} → http://localhost:5173"
  echo ""
  echo "  CTRL+C to stop both"
  echo ""
  echo "  Tip: install tmux for a proper side-by-side split"
  echo ""

  cleanup() {
    echo ""
    echo "Stopping..."
    kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    wait "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    exit 0
  }
  trap cleanup INT TERM

  wait "$BACKEND_PID" "$FRONTEND_PID"
fi

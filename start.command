#!/bin/bash
# Serves this folder to this Mac only and opens it in Chrome.
# Keep the port the same: Chrome ties your saved stories and attempts to this address.
cd "$(dirname "$0")" || exit 1
PORT=8765
URL="http://localhost:$PORT"

open_app() { open -a "Google Chrome" "$URL" 2>/dev/null || echo "Open $URL in Google Chrome."; }

PAGE="$(curl -s --max-time 2 "$URL/")"
if echo "$PAGE" | grep -q "Speaker Coach"; then
  echo "Already running at $URL"; open_app; exit 0
fi
if echo "$PAGE" | grep -q "Story Bank"; then
  echo "The old version is still running. Press Control-C in its Terminal window, then start this again."; exit 1
fi
if lsof -nP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Another program is using port $PORT. Quit it, then try again."; exit 1
fi

PY="$(command -v python3)"
# Apple's built-in python3 is only a stub until the developer tools are installed.
if [ "$PY" = "/usr/bin/python3" ] && [ "$(uname)" = Darwin ] && ! xcode-select -p >/dev/null 2>&1; then PY=""; fi

echo "Your Friend, Speaker Coach is running at $URL"
echo "Keep this window open while you use it. Press Control-C to stop."
(sleep 1; open_app) &
if [ -n "$PY" ]; then
  exec "$PY" -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1
else
  exec ruby -run -e httpd . -p "$PORT" -b 127.0.0.1 >/dev/null 2>&1
fi

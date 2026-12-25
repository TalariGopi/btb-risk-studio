#!/bin/bash
# bTB-RISK Studio: run the tool on this Mac. Double-click. Close the window to stop.
cd "$(dirname "$0")"
echo "[1/3] Folder: $(pwd)"
PORT=8765
echo "[2/3] Starting local web server on port $PORT ..."
python3 -m http.server $PORT >/dev/null 2>&1 &
PID=$!; sleep 1
if kill -0 $PID 2>/dev/null; then echo "      server running (process $PID)"; else echo "      could not start the server; opening the file directly"; open index.html; exit 0; fi
echo "[3/3] Opening http://localhost:$PORT in your browser"
open "http://localhost:$PORT/index.html"
echo ""; echo "The tool is running. Leave this window open. Press Ctrl+C or close it to stop."
trap "kill $PID 2>/dev/null; echo 'Stopped.'" EXIT
while kill -0 $PID 2>/dev/null; do printf "."; sleep 5; done

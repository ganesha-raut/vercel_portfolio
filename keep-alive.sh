#!/bin/bash
while true; do
  echo "[$(date)] Starting Next.js..."
  NODE_OPTIONS="--max-old-space-size=3072" npx next dev -p 3000 2>&1
  EXIT=$?
  echo "[$(date)] Exited with code $EXIT. Restarting in 2s..."
  sleep 2
done

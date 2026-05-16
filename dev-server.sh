#!/bin/bash
cd /home/z/my-project
LOG=/home/z/my-project/dev.log
while true; do
  echo "[$(date)] Starting..." >> $LOG
  NODE_OPTIONS="--max-old-space-size=3072" node node_modules/.bin/next dev -p 3000 >> $LOG 2>&1
  echo "[$(date)] Crashed. Restarting in 2s..." >> $LOG
  sleep 2
done

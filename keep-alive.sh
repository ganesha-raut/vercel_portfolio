#!/bin/bash
# Keep checking and restarting the Next.js server
LOG=/tmp/next-keepalive.log
while true; do
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    cd /home/z/my-project
    node node_modules/.bin/next dev -p 3000 >> $LOG 2>&1 &
    disown
    echo "$(date): Restarted server" >> $LOG
  fi
  sleep 5
done

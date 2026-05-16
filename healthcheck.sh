#!/bin/bash
# Check if Next.js is running on port 3000
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null | grep -q "200"; then
  cd /home/z/my-project
  pkill -f "next dev" 2>/dev/null
  sleep 2
  nohup bun run dev > /tmp/next-health.log 2>&1 &
  disown
  echo "$(date): Restarted Next.js dev server" >> /tmp/healthcheck.log
fi

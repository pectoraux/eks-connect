#!/bin/bash
cd /home/z/my-project/mini-services/realtime
while true; do
  bun index.ts >> /home/z/my-project/realtime.log 2>&1
  echo "[$(date)] realtime exited, restarting in 2s..." >> /home/z/my-project/realtime.log
  sleep 2
done

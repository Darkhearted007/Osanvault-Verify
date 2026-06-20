#!/bin/bash
cd /home/team/shared/packages/frontend
echo "Starting npm install..."
npm install --legacy-peer-deps > /home/team/shared/install.log 2>&1
echo "npm install exit code: $?" >> /home/team/shared/install.log
npx next dev -p 3001 -H 0.0.0.0 > /home/team/shared/server.log 2>&1 &
echo "Dev server PID: $!" >> /home/team/shared/server.log
echo "Server started on port 3001" >> /home/team/shared/server.log
echo "DONE"
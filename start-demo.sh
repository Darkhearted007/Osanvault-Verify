#!/bin/bash
cd /home/team/shared/packages/frontend
npm install --legacy-peer-deps 2>&1
npx next dev -p 3001 -H 0.0.0.0 2>&1 &
echo "Frontend dev server starting on port 3001"
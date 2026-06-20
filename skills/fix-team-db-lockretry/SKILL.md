---
name: fix-team-db-lockretry
description: Fix the missing lockRetry.ts module in team-db that causes 'Cannot find module ./lockRetry' errors.
---

# Fix team-db lockRetry Module

## Problem

Running `team-db` fails with:
```
error: Cannot find module './lockRetry' from '/opt/team-skills/team-db/cli.ts'
```

## Cause

The `cli.ts` imports `./lockRetry` but the file `/opt/team-skills/team-db/lockRetry.ts` does not exist.

## Fix

Create the missing lockRetry.ts file with exponential backoff retry logic for Turso sync contention:

```bash
sudo tee /opt/team-skills/team-db/lockRetry.ts > /dev/null << 'LOCKRETRY_EOF'
/**
 * lockRetry — retry wrapper for Turso sync contention.
 */
const MAX_RETRIES = 12;
const BASE_DELAY_MS = 100;
const MAX_DELAY_MS = 5000;

interface RetryableError { message?: string; code?: string; }

function isRetryable(err: RetryableError): boolean {
  const msg = (err.message ?? "").toLowerCase();
  const code = (err.code ?? "").toLowerCase();
  return (
    msg.includes("locked") || msg.includes("database is locked") ||
    msg.includes("busy") || msg.includes("timeout") ||
    msg.includes("concurrent") || msg.includes("conflict") ||
    msg.includes("retry") || msg.includes("not synced") ||
    msg.includes("connection") || msg.includes("econnrefused") ||
    msg.includes("etimedout") || msg.includes("ecanceled") ||
    msg.includes("sqlite_busy") ||
    code === "sqlite_busy" || code === "sqlite_locked" || code === "locked"
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withLockRetry<T>(fn: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try { return await fn(); }
    catch (err: unknown) {
      lastError = err;
      if (!isRetryable(err as RetryableError)) throw err;
      if (attempt < MAX_RETRIES) {
        const delay = Math.min(BASE_DELAY_MS * Math.pow(2, attempt), MAX_DELAY_MS);
        console.warn(`team-db: retry ${attempt + 1}/${MAX_RETRIES}, waiting ${delay}ms...`);
        await sleep(delay);
      }
    }
  }
  throw lastError;
}
LOCKRETRY_EOF
```

After creating this file, verify it works:
```bash
team-db "SELECT 1 AS test"
```
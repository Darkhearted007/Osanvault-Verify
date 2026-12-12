# D.004-E — Blockchain write endpoint lockdown

**Status:** Implemented in a review branch; CI and runtime verification pending  
**Scope:** ÒsánVault Verify only  
**Baseline:** `main` at `afec932e524ec4bab36f9b7362b1ad8fc99af324`

## Security change

The document registration and revocation endpoints can cause transactions through the backend-configured signer. They are now protected by two independent controls:

1. **Authentication and authorization:** both `POST /blockchain/register` and `POST /blockchain/revoke/:tokenId` require a valid JWT and `UserRole.ADMIN`. The controller explicitly applies `JwtAuthGuard` followed by `RolesGuard`.
2. **Default-deny feature flag:** the service checks `blockchain.writesEnabled` before either write operation. Configuration reads `BLOCKCHAIN_WRITES_ENABLED` and enables writes only when its exact value is `true`. The example environment sets it to `false`.

The service-level check is intentional defense in depth: another controller or internal caller cannot accidentally bypass the write kill switch.

The shared `RolesGuard` now implements `CanActivate` and evaluates role metadata against the authenticated request user. It rejects missing user context and roles not explicitly allowed. The JWT guard remains responsible for authentication and is applied before the role guard on the two write routes.

## Unchanged operations

- `GET /blockchain/health` remains read-only.
- `POST /blockchain/verify` and `POST /blockchain/verify-by-hash` remain read-only contract calls and are not covered by the write feature flag.

## Tests added

`blockchain.security.spec.ts` covers:
- ADMIN role accepted;
- non-admin rejected;
- missing authenticated user rejected;
- service registration rejected while the write flag is disabled.

## Operational rule

Do not set `BLOCKCHAIN_WRITES_ENABLED=true` until signer custody, deployment environment, transaction monitoring, rate limits, idempotency, and the contract's own authorization model have been independently reviewed. This change does not claim those controls are already complete.

## Verification still required

- Run backend Jest tests and TypeScript build in CI.
- Confirm the PR checks are green and review the generated logs.
- Add endpoint-level HTTP tests for missing, invalid, and non-admin JWTs before enabling writes in any deployed environment.
- Keep blockchain writes disabled until the separate operational approval gate is satisfied.

No contract deployment, signer action, production configuration change, or parent ÒsánVault Africa integration was performed.

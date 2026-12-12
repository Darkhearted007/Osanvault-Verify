# ÒsánVault Verify — D.003 Critical Security Remediation Plan

**Priority:** Critical  
**Target:** Backend, blockchain adapter, contract integration and CI  
**Baseline:** Repository `main` as reviewed for this plan  
**Status:** Findings and required controls documented; code remediation not yet certified.

## 1. Scope and method

This document records static findings from the repository source. It does not claim that tests were run or that a deployed environment was inspected.

Reviewed source includes:
- `packages/backend/src/modules/auth/auth.service.ts`
- `packages/backend/src/common/guards/roles.guard.ts`
- `packages/backend/src/modules/documents/documents.controller.ts`
- `packages/backend/src/modules/documents/documents.service.ts`
- `packages/backend/src/modules/blockchain/blockchain.controller.ts`
- `packages/backend/src/modules/blockchain/blockchain.service.ts`
- `packages/backend/src/modules/verification/verification.service.ts`
- `packages/backend/src/modules/upload/upload.controller.ts`
- `packages/backend/src/modules/upload/upload.service.ts`
- `packages/contracts/contracts/DocumentRegistry.sol`
- `packages/contracts/contracts/interfaces/IDocumentRegistry.sol`
- `packages/contracts/abis/DocumentRegistry.json`
- `.github/workflows/backend-ci.yml`

## 2. Critical findings

### D.003-A — Blockchain adapter / ABI mismatch

**Evidence**
The Solidity interface exposes:
- `registerDocument(bytes32 documentHash, string docType, string metadata)`;
- `verifyDocument(bytes32 documentHash)`, returning registration flag, status, owner, document type and timestamp;
- hash-keyed revoke and transfer operations.

The backend service and committed ABI describe an incompatible token-ID interface, including `registerDocument(bytes32, string)` returning a token ID, `verifyDocument(uint256, bytes32)`, and token-ID-based revoke/transfer functions. The backend also expects an event shape with a token ID that is not the event declared by the current Solidity interface.

**Risk**
Calls may revert or decode incorrectly. The application may report false success/failure or be unable to read registry state.

**Required remediation**
1. Treat the Solidity interface and compiled artifact from the selected deployment as the source of truth.
2. Regenerate and pin the ABI from the exact contract build.
3. Rewrite the backend adapter against exact function signatures, return tuple, enum mapping, and event fields.
4. Add unit tests using a contract mock generated from the ABI.
5. Add local-chain integration tests for register, verify, revoke, dispute, transfer and pause/role behavior.
6. Check contract bytecode at the configured address and verify chain ID before reporting the contract as connected.
7. Do not invent a token ID if the contract is hash-keyed.

**Acceptance**
All adapter calls match the compiled ABI; test coverage includes positive, negative, reverted, missing-code and wrong-network cases.

### D.003-B — Refresh-token hash comparison defect

**Evidence**
`generateTokens` hashes the refresh token before calling `updateRefreshToken`. `refreshToken` compares the stored `user.refreshToken` value directly with the raw token supplied by the caller.

**Risk**
Legitimate refresh requests are likely rejected; changing the comparison without a secure design could create replay or token substitution vulnerabilities.

**Required remediation**
1. Verify the presented token's signature, issuer, audience, expiry and token purpose.
2. Hash the presented token with the same one-way scheme and compare using a constant-time comparison.
3. Rotate refresh tokens on use and invalidate the previous hash atomically.
4. Bind refresh tokens to the intended user/session and reject revoked or expired sessions.
5. Add tests for valid, invalid, expired, replayed, rotated, and cross-user tokens.

**Acceptance**
Only a valid current refresh token can rotate; reuse of a previous token is rejected and audited.

### D.003-C — Password hashing and JWT secret configuration

**Evidence**
Password hashing uses unsalted SHA-256. Refresh JWT secret and access-token configuration include insecure fallback patterns in the source reviewed.

**Risk**
Fast offline password guessing and predictable secret fallback undermine authentication.

**Required remediation**
1. Migrate password storage to Argon2id (preferred) or an appropriately configured bcrypt/scrypt implementation with unique salts.
2. Verify existing accounts through a controlled migration strategy; do not silently reinterpret legacy hashes.
3. Require strong secrets from a secret manager/environment at startup; fail closed in production if absent.
4. Separate access and refresh signing keys, algorithms, audiences, issuers and lifetimes.
5. Add tests that production startup fails without required secrets.

**Acceptance**
No production fallback secrets; new password hashes use a memory-hard password hashing algorithm; migration behavior is tested.

### D.003-D — Record-level authorization / IDOR

**Evidence**
The documents controller uses `JwtAuthGuard` for record read/delete routes, but the shown controller methods do not pass the authenticated user ID into `findById` or `remove`. The service retrieves/deletes by document ID. Admin routes annotate `@Roles`, but the imported `JwtAuthGuard` only authenticates; the separate `RolesGuard` must be applied for role metadata to take effect.

**Risk**
An authenticated user may be able to read or delete another user's document by changing an identifier. Admin-only routes may not enforce their role annotation.

**Required remediation**
1. Apply both authentication and role authorization consistently, preferably through explicit global guard order or per-route `@UseGuards(JwtAuthGuard, RolesGuard)`.
2. Enforce record ownership in the database query or service authorization policy, not only in the controller.
3. Use an explicit admin policy for cross-user access and log privileged access.
4. Return a consistent not-found/forbidden response that does not disclose another user's record existence.
5. Add two-user IDOR tests for read, update, delete, verification history and download paths.

**Acceptance**
User A cannot access or mutate User B's records; role-restricted routes reject users without the required role.

### D.003-E — Unauthenticated blockchain write endpoints

**Evidence**
The blockchain controller's register and revoke routes have no visible `UseGuards` or role decorators. The backend service uses a configured signer for writes.

**Risk**
An unauthenticated caller may trigger privileged transactions using the server-side signer, subject to the contract's role permissions and service configuration.

**Required remediation**
1. Disable public write routes until an explicit authorization model is implemented.
2. Require authenticated, role-authorized, purpose-bound requests and server-side policy checks.
3. Apply strict rate limits, request validation, idempotency, and audit records.
4. Separate registrar, revoker and dispute-management privileges.
5. Keep signer keys in a dedicated secret manager or signing service; never return them to the API or agent skill.
6. Add authorization tests for anonymous, ordinary, registrar, revoker and administrator roles.

**Acceptance**
Anonymous and ordinary users cannot trigger privileged writes; every accepted write has an authenticated actor and auditable authorization decision.

### D.003-F — Upload implementation is not durable storage

**Evidence**
The upload controller binds `POST /upload/url` filename/content-type parameters using `@UploadedFile()` without a file interceptor. The service returns local placeholder upload paths rather than presigned S3/R2 URLs. The direct file route computes a hash and returns a truncated base64 preview; no storage persistence is shown in this service/controller path.

**Risk**
The API may tell users an upload URL exists when no usable signed URL is issued, and may accept files without durable persistence or adequate validation.

**Required remediation**
1. Bind upload request metadata using a validated DTO from `@Body()`.
2. Implement real S3/R2 presigned URL generation with narrowly scoped object key, content type, size and expiry constraints.
3. Validate actual file size and inspect file content/signature; do not trust the supplied MIME type or extension.
4. Persist files to configured object storage; store object key, checksum, ownership, retention and access policy.
5. Avoid returning file bytes/base64 previews in ordinary API responses.
6. Add malware scanning/quarantine and safe download controls before production use.
7. Add tests for oversized, malformed, spoofed-MIME, unauthorized and failed-storage uploads.

**Acceptance**
A successful upload produces a retrievable object in configured storage, with verified content hash and ownership metadata. Failure is explicit and does not create a misleading document record.

### D.003-G — Verification result semantics

**Evidence**
The verification service can return `VALID` based only on the database document status when no computed hash is provided. Public hash lookup returns a status-derived result and writes `blockchainVerified: false`.

**Risk**
Users may interpret a database status lookup as cryptographic or blockchain verification.

**Required remediation**
1. Separate status lookup, file-hash comparison, platform record lookup, on-chain lookup and authoritative registry search in API result types.
2. Require a freshly computed file hash for a cryptographic integrity result.
3. Only set blockchain verification true after a successful call to the confirmed deployed contract on the expected chain.
4. Return evidence source, checked-at timestamp, network, contract address, block number and transaction reference where available.
5. Update UI and documentation to avoid a generic “verified” label when only a status lookup occurred.

**Acceptance**
Every result clearly identifies its evidence level; a database-only result cannot be represented as an on-chain or authoritative title verification.

### D.003-H — CI reproducibility and lint enforcement

**Evidence**
The root repository has no `package-lock.json` in the reviewed branch, while CI runs `npm ci`. The lint step has `continue-on-error: true`.

**Risk**
CI installation may fail without a lockfile, dependency resolution is not reproducible, and lint defects do not fail the pipeline.

**Required remediation**
1. Generate and commit a root workspace lockfile using the agreed Node/npm versions.
2. Use `npm ci` consistently and pin the runtime/toolchain.
3. Remove `continue-on-error: true` from lint.
4. Run backend, frontend, shared package and contract builds/tests as separate required jobs.
5. Add contract static analysis and coverage thresholds appropriate to the codebase.
6. Protect the default branch with required checks.

**Acceptance**
A clean checkout can install and build reproducibly; lint, typecheck, unit, contract and integration test failures block merge.

## 3. Remediation order

1. D.003-E: disable or protect privileged blockchain writes.
2. D.003-D: fix role enforcement and record-level ownership checks.
3. D.003-B and D.003-C: repair refresh-token lifecycle and password/JWT secret handling.
4. D.003-A: reconcile ABI and backend adapter.
5. D.003-F: implement durable, validated upload flow.
6. D.003-G: correct verification evidence semantics.
7. D.003-H: restore deterministic, blocking CI.
8. Run the complete test suite and conduct an independent security review.

## 4. Release gate

Do not connect a marketplace-distributed agent skill to private platform endpoints or present the platform as production-ready until all critical findings are remediated, tests pass, and an authorized deployment review confirms the deployed backend, database, signer, storage and contract configuration.

## 5. Explicit limitations

This is a source-code review plan, not a penetration test, audit attestation, legal opinion, or live deployment verification. It does not establish whether a production environment is exposed or whether any specific exploit has occurred.

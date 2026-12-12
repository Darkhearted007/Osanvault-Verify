# ÒsánVault Verify — Standalone Agent Skill Architecture

**Document:** D.002  
**Version:** 1.0  
**Status:** Architecture baseline for review; not a production integration approval.

## 1. Objective

Create a separately distributable AI-agent skill for property-document due-diligence assistance while preserving ÒsánVault Africa's ownership and control of the original ÒsánVault Verify technology.

The skill is an agent-facing product surface, not a copy of the platform. It must remain useful in offline/manual mode and must not imply access to private platform functions when no authorized connector exists.

## 2. Ownership and product boundary

### Parent technology layer — retained by ÒsánVault Africa

The parent company retains ownership and control of the original technology and any existing or future proprietary components, including:
- backend services and application source;
- database, records, data models, and operational data;
- smart contracts, deployment configuration, and privileged upgrade/signing controls;
- storage, RPC, indexing, fraud and risk systems;
- private integrations, credentials, internal security controls, and confidential know-how;
- trademarks, brand assets, and platform-specific commercial rights.

### Standalone skill layer — separately distributable

The marketplace edition consists of:
- public-facing skill instructions and workflows;
- generic due-diligence checklists and output templates;
- integration-neutral request/response contracts;
- optional adapters only where separately authorized and documented.

The skill license is intended to be non-exclusive and limited. Distribution does not transfer source-code ownership, platform IP, data rights, sublicensing rights, or access to private systems. Final marketplace terms and the skill's own license must be reviewed and approved by the IP owner before publication.

## 3. Logical architecture

```text
User / Agent Host
       |
       v
Standalone Osanvault-Verify Skill
  - document review guidance
  - due-diligence checklist
  - evidence classification
  - cautious result generation
       |
       +--------------------+
       |                    |
       v                    v
Manual / offline mode    Authorized connector (optional)
                              |
                              v
                       Public API gateway
                       - authentication
                       - least privilege
                       - rate limiting
                       - audit trail
                              |
                              v
                    ÒsánVault Verify platform
                    - application services
                    - data stores
                    - blockchain adapter
                    - evidence records
```

The optional connector is not included as an active capability until an API contract, credentials lifecycle, data-processing terms, and security review are approved.

## 4. Modes of operation

### Mode A — Manual / standalone

Available immediately from the skill specification. It can:
- review user-supplied documents when file tools are available;
- identify fields and inconsistencies;
- prepare checklists and requests for registry searches;
- explain hashes and evidence levels;
- summarize evidence supplied by the user.

It cannot query the private platform, verify government records, compute a file hash unless an available tool actually does so, or assert live blockchain status without a live authorized source.

### Mode B — Authorized platform integration

A future integration may expose narrow operations such as:
- submit a document fingerprint for a record lookup;
- retrieve a public verification receipt;
- retrieve status and provenance metadata approved for disclosure;
- request a verification workflow and receive a job/result reference.

It must not expose administrative CRUD, arbitrary database queries, signer operations, contract upgrades, private customer records, or privileged fraud controls to a marketplace skill.

## 5. Proposed API contract (not yet implemented)

Example request shape:

```json
{
  "request_id": "client-generated-opaque-id",
  "operation": "lookup_document_fingerprint",
  "document_hash": "64-character-lowercase-hex-sha256",
  "jurisdiction": "NG",
  "purpose": "property_due_diligence"
}
```

Example response shape:

```json
{
  "request_id": "same-opaque-id",
  "source": "osanvault_verify",
  "result": "record_found",
  "document_hash": "64-character-lowercase-hex-sha256",
  "record_status": "active",
  "blockchain": {
    "checked": false,
    "network": null,
    "chain_id": null,
    "contract_address": null,
    "transaction_hash": null,
    "block_number": null
  },
  "checked_at": "ISO-8601 timestamp",
  "limitations": [
    "A record or hash match is not a legal title opinion."
  ]
}
```

These examples are design proposals only. They are not evidence of an existing API, actual platform response, or deployed endpoint. Responses must distinguish database lookup from on-chain confirmation and authoritative registry confirmation.

## 6. Security requirements for any connector

- OAuth 2.0 or equivalent short-lived scoped credentials; no embedded long-lived secrets in the skill.
- Server-side secret storage and rotation.
- TLS in transit; encryption at rest for sensitive records.
- Least-privilege read-only scopes by default.
- Separate elevated approval for any write operation; no write capability in marketplace v1.
- Per-user and per-client rate limits, abuse controls, and request size limits.
- Audit logging with opaque identifiers and minimized personal data.
- Strict schema validation, replay protection where applicable, and idempotency for requests.
- No BVN/NIN, private keys, wallet seed phrases, or raw credentials in skill prompts or logs.
- Data retention, deletion, breach response, and cross-border processing documented before release.
- Contract address bytecode check and ABI/implementation compatibility checks before on-chain claims.

## 7. Evidence taxonomy

The product must preserve separate evidence levels:
1. Document content inspected.
2. Hash recomputed and matched to a named reference.
3. Platform database record found.
4. On-chain contract record read from a confirmed deployed contract.
5. Competent authority registry search returned.

A lower level must never be presented as a higher level. In particular, a platform status flag or on-chain hash record is not proof of legal title, current beneficial ownership, absence of encumbrances, or official government recognition.

## 8. Release plan

| Stage | Deliverable | Exit criteria |
|---|---|---|
| D.001 | Repository baseline review | Findings tied to actual repository files |
| D.002 | Architecture and IP boundary | Parent/skill separation documented |
| D.003 | Security remediation | Critical backend and contract risks resolved and tested |
| D.004 | Skill package | Valid metadata, clear scope, safe workflows |
| D.005 | Adapter contract | Approved API specification and threat model |
| D.006 | Compatibility tests | Skill behavior and adapter contract tests pass |
| D.007 | IP and marketplace review | Ownership, license, commercial and payout terms approved |
| D.008 | Marketplace submission | Owner-approved listing and release evidence |

## 9. Current repository constraints observed

The current repository's backend and Solidity contract are not yet safe to expose through a public agent connector. The initial source review found:
- backend blockchain service and ABI signatures inconsistent with the actual `DocumentRegistry` interface;
- refresh-token validation compares a stored hash with the raw refresh token;
- document record routes need record-level ownership enforcement and correct role guard application;
- blockchain mutation routes have no visible authentication/role guard at the controller;
- upload routes do not implement real S3/R2 presigned URLs and the direct-upload controller returns a base64 preview rather than persisting the file;
- verification paths can return a database status result with `blockchainVerified: false`;
- CI invokes `npm ci` without a repository lockfile, and lint is configured to continue after errors.

These are static code-review findings. No test suite, production deployment, live RPC, or authoritative registry was exercised as part of this architecture document.

## 10. Decision gates

Do not connect the marketplace skill to the live platform until:
- D.003 critical security work is complete;
- backend and contract ABI are reconciled and integration-tested;
- read-only public API scope is approved;
- privacy, retention, logging, and threat model are reviewed;
- the marketplace's current terms, fees, payout routes, traffic claims, and license requirements are verified;
- ÒsánVault Africa approves the exact release artifact and listing.

## 11. Explicit non-goals for v1

- No transfer or sale of the parent platform's source code or IP.
- No public access to private production systems.
- No wallet signing, transaction submission, contract administration, or upgrade operations.
- No legal title certification or government registry representation.
- No claims of AI fraud detection accuracy without validated evidence and test results.

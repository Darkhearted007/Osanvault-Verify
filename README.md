# ÒsánVault Verify

**Verify Before You Buy.** Blockchain-backed property document verification for Nigeria and Africa.

## Monorepo Structure

```
osanvault-verify/
├── packages/
│   ├── backend/          # NestJS API Server
│   │   ├── src/
│   │   │   ├── config/           # Environment config
│   │   │   ├── database/         # TypeORM entities & migrations
│   │   │   ├── modules/          # Feature modules
│   │   │   │   ├── auth/         # JWT + Role-based auth
│   │   │   │   ├── documents/    # Document CRUD & upload
│   │   │   │   ├── users/        # User management
│   │   │   │   ├── verification/ # Document verification
│   │   │   │   ├── blockchain/   # Smart contract integration
│   │   │   │   ├── fraud/        # Fraud detection engine
│   │   │   │   ├── property/     # Property management
│   │   │   │   ├── search/       # Elasticsearch search
│   │   │   │   ├── upload/       # File upload (S3/R2)
│   │   │   │   └── geo/          # Map & geo services
│   │   │   ├── common/           # Shared decorators, guards, pipes
│   │   │   └── main.ts           # Entry point
│   │   └── test/
│   ├── frontend/         # Next.js Web App
│   ├── contracts/        # Solidity Smart Contracts (Hardhat)
│   └── shared/           # Shared TypeScript types
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js >= 20
- npm >= 10
- PostgreSQL 16
- Redis 7
- Docker & Docker Compose (optional)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

```bash
cp packages/backend/.env.example packages/backend/.env
cp packages/contracts/.env.example packages/contracts/.env
cp packages/frontend/.env.local.example packages/frontend/.env.local
```

### 3. Start Infrastructure

```bash
docker compose up -d postgres redis elasticsearch
```

### 4. Run Database Migrations

```bash
npm run build:shared
npm run build:backend
# Run migrations
```

### 5. Start Development

```bash
npm run dev:backend    # API server on :3000
npm run dev:frontend   # Web app on :3001
npm run dev:contracts  # Compile smart contracts
```

## API Documentation

Swagger docs available at `/api/docs` when the backend is running.

## Smart Contracts

- **Network:** Polygon Amoy Testnet (Amoy)
- **Contract:** DocumentRegistry (UUPS upgradeable)
- **Functions:** `registerDocument`, `verifyDocument`, `transferOwnership`, `revokeDocument`

```bash
cd packages/contracts
npm run compile
npm run deploy:amoy
```

## Architecture

The platform uses a modular monolith pattern:

1. **Upload Flow** → SHA-256 hash → Stored in S3/R2 → Hash registered on Polygon
2. **Verification Flow** → Re-upload → Recompute hash → Compare with on-chain record
3. **Fraud Detection** → Duplicate check → Conflict analysis → Alert generation
4. **Ownership Chain** → Transfer records → Immutable audit trail

## Security

- AES-256 encryption at rest
- JWT with refresh tokens
- Rate limiting via Redis
- OWASP compliance (helmet, validation)
- Smart contract access controls

## License

Private — ÒsánVault Verify
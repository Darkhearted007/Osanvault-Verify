# ==========================================
# Stage 1: Install dependencies + Build shared
# ==========================================
FROM node:20-alpine AS deps

WORKDIR /app

# Copy dependency manifests
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/backend/package.json ./packages/backend/package.json

# Install all workspace dependencies (no scripts yet — native deps can wait)
RUN npm ci --ignore-scripts

# ==========================================
# Stage 2: Build shared types package
# ==========================================
FROM node:20-alpine AS build-shared
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.base.json ./
COPY packages/shared ./packages/shared

RUN npm run build:shared

# ==========================================
# Stage 3: Build NestJS backend
# ==========================================
FROM node:20-alpine AS build-backend
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/backend ./packages/backend

# Copy pre-built shared dist
COPY --from=build-shared /app/packages/shared/dist ./packages/shared/dist

RUN npm run build:backend

# ==========================================
# Stage 4: Production image
# ==========================================
FROM node:20-alpine AS production

WORKDIR /app

# System dependencies
RUN apk add --no-cache tini curl

# Create non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy production dependencies
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package.json ./package.json
COPY --from=deps /app/tsconfig.base.json ./tsconfig.base.json

# Copy shared types (runtime dependency)
COPY --from=build-shared /app/packages/shared/dist ./packages/shared/dist
COPY packages/shared/package.json ./packages/shared/package.json

# Copy compiled backend
COPY --from=build-backend /app/packages/backend/dist ./packages/backend/dist
COPY packages/backend/package.json ./packages/backend/package.json

# Copy templates/assets if any
COPY packages/backend/src/assets ./packages/backend/dist/assets 2>/dev/null || true

# Set ownership
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/api/blockchain/health || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "packages/backend/dist/main.js"]
export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  host: process.env.HOST ?? '0.0.0.0',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  apiPrefix: process.env.API_PREFIX ?? 'api',

  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL ?? '60000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
  },

  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '5432', 10),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    name: process.env.DB_NAME ?? 'osanvault',
  },

  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
  },

  jwt: {
    secret: process.env.JWT_SECRET ?? 'super-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  },

  blockchain: {
    chainId: parseInt(process.env.CHAIN_ID ?? '80002', 10), // Polygon Amoy Testnet
    rpcUrl: process.env.RPC_URL ?? '',
    contractAddress: process.env.CONTRACT_ADDRESS ?? '',
    explorerUrl: process.env.EXPLORER_URL ?? 'https://amoy.polygonscan.com',
    networkName: process.env.NETWORK_NAME ?? 'Polygon Amoy Testnet',
    privateKey: process.env.WALLET_PRIVATE_KEY ?? '',
    // Explicit opt-in; never enable blockchain writes by default.
    writesEnabled: process.env.BLOCKCHAIN_WRITES_ENABLED === 'true',
  },

  storage: {
    provider: process.env.STORAGE_PROVIDER ?? 's3',
    s3: {
      region: process.env.AWS_REGION ?? 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
      bucket: process.env.AWS_S3_BUCKET ?? 'osanvault-documents',
    },
    r2: {
      endpoint: process.env.R2_ENDPOINT ?? '',
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
      bucket: process.env.R2_BUCKET ?? 'osanvault-documents',
      publicUrl: process.env.R2_PUBLIC_URL ?? '',
    },
  },

  strile: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
    priceIds: {
      basic: process.env.STRIPE_PRICE_BASIC ?? '',
      pro: process.env.STRIPE_PRICE_PRO ?? '',
      enterprise: process.env.STRIPE_PRICE_ENTERPRISE ?? '',
    },
  },

  openai: {
    apiKey: process.env.OPENAI_API_KEY ?? '',
    model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  },

  mapbox: {
    token: process.env.MAPBOX_TOKEN ?? '',
  },

  elasticsearch: {
    node: process.env.ELASTICSEARCH_NODE ?? 'http://localhost:9200',
    apiKey: process.env.ELASTICSEARCH_API_KEY ?? '',
  },
});

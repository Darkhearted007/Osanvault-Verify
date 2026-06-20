// ÒsánVault Verify — Shared Types

// === User & Auth Types ===

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  SURVEYOR = 'surveyor',
  LAWYER = 'lawyer',
  GOVERNMENT_OFFICER = 'government_officer',
}

export interface IUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  walletAddress?: string;
  organization?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

// === Document Types ===

export enum DocumentStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  REVOKED = 'revoked',
  DISPUTED = 'disputed',
  EXPIRED = 'expired',
}

export enum DocumentType {
  LAND_TITLE = 'land_title',
  CERTIFICATE_OF_OCCUPANCY = 'certificate_of_occupancy',
  DEED_OF_ASSIGNMENT = 'deed_of_assignment',
  SURVEY_PLAN = 'survey_plan',
  POWER_OF_ATTORNEY = 'power_of_attorney',
  BUILDING_PLAN = 'building_plan',
  OTHER = 'other',
}

export interface IDocument {
  id: string;
  userId: string;
  title: string;
  description?: string;
  documentType: DocumentType;
  status: DocumentStatus;
  fileHash: string; // SHA-256 of the uploaded file
  fileUrl: string; // S3/R2 URL
  fileSize: number;
  mimeType: string;
  blockchainTxHash?: string;
  blockchainTokenId?: string;
  propertyId?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// === Property Types ===

export interface IProperty {
  id: string;
  documentId: string;
  title: string;
  description?: string;
  location: {
    address: string;
    city: string;
    state: string;
    country: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  parcelId?: string;
  areaSize?: number;
  areaUnit?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// === Verification Types ===

export enum VerificationResult {
  VALID = 'valid',
  TAMPERED = 'tampered',
  NOT_FOUND = 'not_found',
  REVOKED = 'revoked',
  ERROR = 'error',
}

export interface IVerification {
  id: string;
  documentId: string;
  result: VerificationResult;
  originalHash?: string;
  computedHash?: string;
  blockchainVerified?: boolean;
  verifiedBy?: string;
  ipAddress?: string;
  createdAt: string;
}

// === Ownership Types ===

export interface IOwnershipRecord {
  id: string;
  documentId: string;
  fromUserId?: string;
  toUserId: string;
  transferType: 'initial' | 'transfer' | 'split' | 'merge';
  blockchainTxHash?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// === Fraud Alert Types ===

export enum FraudAlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum FraudAlertType {
  DUPLICATE_DOCUMENT = 'duplicate_document',
  TAMPERED_DOCUMENT = 'tampered_document',
  SUSPICIOUS_TRANSFER = 'suspicious_transfer',
  FORGED_SIGNATURE = 'forged_signature',
  PROPERTY_CONFLICT = 'property_conflict',
  BLACKLISTED_WALLET = 'blacklisted_wallet',
}

export interface IFraudAlert {
  id: string;
  documentId: string;
  alertType: FraudAlertType;
  severity: FraudAlertSeverity;
  description: string;
  details?: Record<string, unknown>;
  resolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

// === API Types ===

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UploadDocumentDto {
  title: string;
  description?: string;
  documentType: DocumentType;
  propertyId?: string;
  metadata?: Record<string, unknown>;
}

export interface VerifyDocumentResponse {
  result: VerificationResult;
  document?: {
    id: string;
    title: string;
    documentType: DocumentType;
    status: DocumentStatus;
    createdAt: string;
  };
  blockchainRecord?: {
    txHash: string;
    blockNumber: number;
    timestamp: string;
  };
  ownership?: IOwnershipRecord[];
}

// === Blockchain Types ===

export interface BlockchainConfig {
  chainId: number;
  rpcUrl: string;
  contractAddress: string;
  explorerUrl: string;
  networkName: string;
}

export interface BlockchainTransaction {
  hash: string;
  blockNumber: number;
  from: string;
  to: string;
  status: 'pending' | 'confirmed' | 'failed';
  gasUsed?: string;
  timestamp?: string;
}

// === Pagination ===

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// === Search ===

export interface SearchParams {
  query: string;
  filters?: Record<string, unknown>;
  pagination?: PaginationParams;
}
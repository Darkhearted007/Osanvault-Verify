export const SITE_NAME = 'ÒsánVault Verify';
export const SITE_TAGLINE = 'Verify Before You Buy';
export const SITE_DESCRIPTION =
  'Blockchain-backed property document verification platform for Nigeria. Verify land titles, deeds, and property documents instantly.';

export const APP_VERSION = '1.0.0';

export const POLYGON_AMOY_CHAIN_ID = 80002;
export const POLYGON_MAINNET_CHAIN_ID = 137;

export const ROLES = {
  VISITOR: 'visitor',
  USER: 'user',
  SURVEYOR: 'surveyor',
  LAWYER: 'lawyer',
  GOVERNMENT_OFFICER: 'government_officer',
  ADMIN: 'admin',
} as const;

export const DOCUMENT_TYPES = [
  { value: 'land_title', label: 'Land Title' },
  { value: 'certificate_of_occupancy', label: 'Certificate of Occupancy' },
  { value: 'deed_of_assignment', label: 'Deed of Assignment' },
  { value: 'survey_plan', label: 'Survey Plan' },
  { value: 'power_of_attorney', label: 'Power of Attorney' },
  { value: 'building_plan', label: 'Building Plan' },
  { value: 'other', label: 'Other' },
] as const;

export const DOCUMENT_STATUS = {
  pending: { label: 'Pending', color: 'text-yellow-600 bg-yellow-50' },
  active: { label: 'Active', color: 'text-green-600 bg-green-50' },
  revoked: { label: 'Revoked', color: 'text-red-600 bg-red-50' },
  disputed: { label: 'Disputed', color: 'text-orange-600 bg-orange-50' },
  expired: { label: 'Expired', color: 'text-gray-600 bg-gray-50' },
} as const;

export const VERIFICATION_RESULT = {
  valid: { label: 'Valid', color: 'text-green-600 bg-green-50', icon: 'CheckCircle' },
  tampered: { label: 'Tampered', color: 'text-red-600 bg-red-50', icon: 'AlertTriangle' },
  not_found: { label: 'Not Found', color: 'text-gray-600 bg-gray-50', icon: 'SearchX' },
  revoked: { label: 'Revoked', color: 'text-orange-600 bg-orange-50', icon: 'Ban' },
  error: { label: 'Error', color: 'text-red-600 bg-red-50', icon: 'XCircle' },
} as const;

export const FRAUD_SEVERITY = {
  low: { label: 'Low', color: 'text-yellow-600 bg-yellow-50' },
  medium: { label: 'Medium', color: 'text-orange-600 bg-orange-50' },
  high: { label: 'High', color: 'text-red-600 bg-red-50' },
  critical: { label: 'Critical', color: 'text-red-800 bg-red-100' },
} as const;

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue',
  'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo',
  'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
] as const;

export const MAX_FILE_SIZE_MB = 10;
export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout',
    REFRESH: '/api/auth/refresh',
    PROFILE: '/api/auth/profile',
  },
  DOCUMENTS: {
    LIST: '/api/documents',
    UPLOAD: '/api/documents/upload',
    DETAIL: (id: string) => `/api/documents/${id}`,
    DELETE: (id: string) => `/api/documents/${id}`,
  },
  VERIFICATION: {
    VERIFY: '/api/verification/verify',
    VERIFY_HASH: '/api/verification/verify-hash',
    HISTORY: (id: string) => `/api/verification/${id}/history`,
  },
  PROPERTIES: {
    LIST: '/api/properties',
    DETAIL: (id: string) => `/api/properties/${id}`,
    SEARCH: '/api/properties/search',
  },
  USERS: {
    LIST: '/api/users',
    DETAIL: (id: string) => `/api/users/${id}`,
  },
  FRAUD: {
    ALERTS: '/api/fraud/alerts',
    RESOLVE: (id: string) => `/api/fraud/alerts/${id}/resolve',
  },
  DASHBOARD: {
    STATS: '/api/dashboard/stats',
    RECENT: '/api/dashboard/recent',
  },
  ADMIN: {
    STATS: '/api/admin/stats',
    USERS: '/api/admin/users',
    DOCUMENTS: '/api/admin/documents',
  },
  BLOCKCHAIN: {
    STATUS: '/api/blockchain/status',
    TRANSACTION: (hash: string) => `/api/blockchain/transaction/${hash}`,
  },
} as const;
// Application Constants
// Centralized constants for the frontend

export const APP_CONFIG = {
  name: 'Love All TRP Ledger',
  version: '1.0.0',
  apiTimeout: 30000,
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFileTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
  ],
  pagination: {
    defaultLimit: 10,
    maxLimit: 100,
  },
  dateFormats: {
    display: 'DD/MM/YYYY',
    api: 'YYYY-MM-DD',
    dateTime: 'DD/MM/YYYY HH:mm',
  },
};

export const USER_ROLES = {
  VIEWER: 'viewer',
  MEMBER: 'member',
  CONTRIBUTOR: 'contributor',
  REVIEWER: 'reviewer',
  MANAGER: 'manager',
  ADMIN: 'admin',
  SUPERADMIN: 'superadmin',
};

export const ORG_ROLES = {
  MEMBER: 'member',
  MANAGER: 'manager',
  ADMIN: 'admin',
  OWNER: 'owner',
};

export const CONTRIBUTION_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
};

export const PROGRAMME_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
  CLOSED: 'closed',
};

export const ASSIGNMENT_STATUS = {
  PENDING: 'pending',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
};

export const ATTESTATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
};

export const DISBURSEMENT_STATUS = {
  PENDING: 'pending',
  SCHEDULED: 'scheduled',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
};

export const COMPLIANCE_STATUS = {
  COMPLIANT: 'compliant',
  NON_COMPLIANT: 'non_compliant',
  PENDING_REVIEW: 'pending_review',
  REQUIRES_ACTION: 'requires_action',
};

export const ACTIVITY_TYPES = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  VIEW: 'view',
  DOWNLOAD: 'download',
  UPLOAD: 'upload',
  SHARE: 'share',
  APPROVE: 'approve',
  REJECT: 'reject',
  SUBMIT: 'submit',
  ASSIGN: 'assign',
  UNASSIGN: 'unassign',
  VERIFY: 'verify',
  PROCESS: 'process',
  EXPORT: 'export',
  IMPORT: 'import',
};

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  REFRESH_TOKEN: 'refreshToken',
  CURRENT_ORG_ID: 'currentOrganisationId',
  USER_PREFERENCES: 'userPreferences',
  THEME: 'theme',
  LANGUAGE: 'language',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
};

export default {
  APP_CONFIG,
  USER_ROLES,
  ORG_ROLES,
  CONTRIBUTION_STATUS,
  PROGRAMME_STATUS,
  ASSIGNMENT_STATUS,
  ATTESTATION_STATUS,
  DISBURSEMENT_STATUS,
  COMPLIANCE_STATUS,
  ACTIVITY_TYPES,
  NOTIFICATION_TYPES,
  HTTP_STATUS,
  STORAGE_KEYS,
  ROUTES,
};
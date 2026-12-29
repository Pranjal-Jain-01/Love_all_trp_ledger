// Frontend Routes Configuration
// Mirrors backend/routes/ structure

export const routes = {
  // Auth routes
  auth: {
    login: '/login',
    register: '/register',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',
    verifyEmail: '/verify-email',
  },

  // Organisation routes
  organisation: {
    list: '/organisations',
    create: '/organisations/create',
    detail: (id) => `/organisations/${id}`,
    edit: (id) => `/organisations/${id}/edit`,
    members: (id) => `/organisations/${id}/members`,
    settings: (id) => `/organisations/${id}/settings`,
  },

  // Document routes
  document: {
    list: '/documents',
    create: '/documents/create',
    detail: (id) => `/documents/${id}`,
    edit: (id) => `/documents/${id}/edit`,
    upload: '/documents/upload',
  },

  // Contribution routes
  contribution: {
    list: '/contributions',
    create: '/contributions/create',
    detail: (id) => `/contributions/${id}`,
    edit: (id) => `/contributions/${id}/edit`,
    approve: (id) => `/contributions/${id}/approve`,
  },

  // Programme routes
  programme: {
    list: '/programmes',
    create: '/programmes/create',
    detail: (id) => `/programmes/${id}`,
    edit: (id) => `/programmes/${id}/edit`,
    applications: (id) => `/programmes/${id}/applications`,
  },

  // Assignment routes
  assignment: {
    list: '/assignments',
    create: '/assignments/create',
    detail: (id) => `/assignments/${id}`,
    edit: (id) => `/assignments/${id}/edit`,
    review: (id) => `/assignments/${id}/review`,
  },

  // Activity routes
  activity: {
    list: '/activities',
    create: '/activities/create',
    detail: (id) => `/activities/${id}`,
    edit: (id) => `/activities/${id}/edit`,
    log: '/activities/log',
  },

  // Supervisor routes
  supervisor: {
    queue: '/supervisor-verification-queue',
  },

  // Attestation routes
  attestation: {
    list: '/attestations',
    create: '/attestations/create',
    detail: (id) => `/attestations/${id}`,
    verify: (id) => `/attestations/${id}/verify`,
  },

  // Disbursement routes
  disbursement: {
    list: '/disbursements',
    create: '/disbursements/create',
    detail: (id) => `/disbursements/${id}`,
    process: (id) => `/disbursements/${id}/process`,
    schedule: '/disbursements/schedule',
  },

  // Compliance routes
  compliance: {
    list: '/compliance',
    dashboard: '/compliance/dashboard',
    reports: '/compliance/reports',
    audit: '/compliance/audit',
  },

  // Ledger routes
  ledger: {
    list: '/ledger',
    entries: '/ledger/entries',
    detail: (id) => `/ledger/${id}`,
    export: '/ledger/export',
  },

  // Public routes
  public: {
    home: '/',
    about: '/about',
    contact: '/contact',
    programmes: '/programmes',
    grants: '/grants',
  },

  // Admin routes
  admin: {
    dashboard: '/admin',
    users: '/admin/users',
    organisations: '/admin/organisations',
    settings: '/admin/settings',
    analytics: '/admin/analytics',
  },
};

// Route guards configuration
export const routeGuards = {
  public: ['auth.login', 'auth.register', 'auth.forgotPassword', 'auth.resetPassword', 'auth.verifyEmail', 'public.home', 'public.about', 'public.contact', 'public.programmes', 'public.grants'],
  authenticated: [
    'organisation.list', 'organisation.create', 'organisation.detail', 'organisation.edit', 'organisation.members', 'organisation.settings',
    'document.list', 'document.create', 'document.detail', 'document.edit', 'document.upload',
    'contribution.list', 'contribution.create', 'contribution.detail', 'contribution.edit', 'contribution.approve',
    'programme.list', 'programme.create', 'programme.detail', 'programme.edit', 'programme.applications',
    'assignment.list', 'assignment.create', 'assignment.detail', 'assignment.edit', 'assignment.review',
    'activity.list', 'activity.create', 'activity.detail', 'activity.edit', 'activity.log',
    'attestation.list', 'attestation.create', 'attestation.detail', 'attestation.verify',
    'disbursement.list', 'disbursement.create', 'disbursement.detail', 'disbursement.process', 'disbursement.schedule',
    'compliance.list', 'compliance.dashboard', 'compliance.reports', 'compliance.audit',
    'ledger.list', 'ledger.entries', 'ledger.detail', 'ledger.export',
  ],
  admin: ['admin.dashboard', 'admin.users', 'admin.organisations', 'admin.settings', 'admin.analytics'],
};

export default routes;
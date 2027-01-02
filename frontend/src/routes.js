// Route definitions for the application
//
// Canonical route mapping for the LoveAll Transparency Ledger frontend.
// This file is the single source of truth for route paths. Page components
// and navigation links should reference these constants (e.g.
// routes.disbursement.list) instead of hardcoding path strings.
//
// Routes are grouped by domain. Auth and public routes are unguarded; every
// other domain is protected and requires the corresponding role/permission
// (see AuthContext ROLE_PERMISSIONS and ProtectedRoute).
//
// UNSUPPORTED constants: kept in the file but NOT backed by a real page
// component. They must NOT be registered in App.jsx until a component exists.
// Each unsupported constant is flagged with a comment; see the CHANGES block
// at the end of this file for the full rationale.

export const routes = {
  // ---- Auth (public, unguarded) ----
  auth: {
    login: '/',
    fieldLogin: '/field-login',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',
    verifyEmail: '/verify-email',
    orgRegister: '/org-register',
    // Alias of orgRegister: both resolve to /org-register. Kept as an alias
    // because routes.auth.register is referenced by LoginPage and
    // VerifyEmailPage.
    register: '/org-register',
    docUpload: '/doc-upload',
  },

  // ---- Admin (protected) ----
  admin: {
    dashboard: '/admin-dashboard',
    orgProfile: '/admin-org-profile',
    employees: '/admin-employees',
    employeesSplit: '/admin-employees-split',
    programmes: '/admin-programmes',
    programmesCreate: '/admin-programmes/create',
    programmesEdit: (id) => `/admin-programmes/${id}/edit`,
    assignments: '/admin-assignments',
    users: '/admin-users',
    settings: '/admin-settings',
    analytics: '/admin-analytics',
    documents: '/admin-documents',
    activities: '/admin-activities',
    organisations: '/admin-organisations',
    ledgerReceipt: '/ledger-receipt/:eventId',
  },

  // ---- Finance (protected) ----
  finance: {
    dashboard: '/finance-dashboard',
    contributions: '/finance-contributions',
    transfers: '/finance-transfers',
    expenseNew: '/finance-expense-new',
  },

  // ---- Field (protected) ----
  field: {
    dashboard: '/field-dashboard',
    submissions: '/field-submissions',
    submitActivity: '/field-submit-activity',
    entry: '/field-entry',
    idPass: '/field-id-pass',
  },

  // ---- Verifier (protected) ----
  verifier: {
    dashboard: '/verifier-dashboard',
    centre: '/verifier-centre',
  },

  // ---- Supervisor (protected) ----
  supervisor: {
    // supervisor.dashboard and supervisor.queue both resolved to
    // '/supervisor-verification-queue'. Deduplicated to a single `queue`
    // constant; it is the only one referenced (SupervisorVerificationQueue.jsx).
    queue: '/supervisor-verification-queue',
  },

  // ---- Public (unguarded) ----
  public: {
    dashboard: '/dashboard',
    ledger: '/public-ledger',
    traceability: '/public-traceability',
    grants: '/public-grants',
    programmes: '/public-programmes',
    home: '/public-home',
    about: '/public-about',
    contact: '/public-contact',
    // UNSUPPORTED: no page component exists for /public-grants/:id.
    // Kept (unreferenced) so the constant namespace is preserved; do not register.
    grant: (id) => `/public-grants/${id}`,
    // UNSUPPORTED: no page component exists for /public-programmes/:id.
    // Kept (unreferenced) so the constant namespace is preserved; do not register.
    programme: (id) => `/public-programmes/${id}`,
  },

  // ---- Organisation (protected) ----
  organisation: {
    list: '/organisations',
    create: '/organisations/create',
    detail: (id) => `/organisations/${id}`,
    edit: (id) => `/organisations/${id}/edit`,
    members: (id) => `/organisations/${id}/members`,
    // Added to match the existing App.jsx registration at
    // /organisations/:id/settings (OrganisationSettingsPage).
    settings: (id) => `/organisations/${id}/settings`,
  },

  // ---- Activity (protected) ----
  activity: {
    list: '/activities',
    log: '/activities/log',
  },

  // ---- Contribution (protected) ----
  contribution: {
    list: '/contributions',
    create: '/contributions/create',
    detail: (id) => `/contributions/${id}`,
    edit: (id) => `/contributions/${id}/edit`,
    // UNSUPPORTED: no page component exists for /contributions/:id/documents.
    // Kept (unreferenced) so the constant namespace is preserved; do not register.
    documents: (id) => `/contributions/${id}/documents`,
  },

  // ---- Disbursement (protected) ----
  disbursement: {
    list: '/disbursements',
    create: '/disbursements/create',
    detail: (id) => `/disbursements/${id}`,
    schedule: '/disbursements/schedule',
  },

  // ---- Document (protected) ----
  document: {
    list: '/documents',
    upload: '/documents/upload',
    detail: (id) => `/documents/${id}`,
    edit: (id) => `/documents/${id}/edit`,
  },

  // ---- Assignment (protected) ----
  assignment: {
    list: '/assignments',
    create: '/assignments/create',
    detail: (id) => `/assignments/${id}`,
    edit: (id) => `/assignments/${id}/edit`,
  },

  // ---- Programme (protected) ----
  programme: {
    list: '/programmes',
    create: '/programmes/create',
    detail: (id) => `/programmes/${id}`,
    edit: (id) => `/programmes/${id}/edit`,
    // UNSUPPORTED: no page component exists for /programmes/:id/applications.
    // Referenced by ProgrammeDetailPage.jsx; kept so that link does not break,
    // but must not be registered until a component exists.
    applications: (id) => `/programmes/${id}/applications`,
  },

  // ---- Ledger (protected) ----
  ledger: {
    list: '/ledger',
    entries: '/ledger/entries',
    detail: (id) => `/ledger/${id}`,
    export: '/ledger/export',
  },

  // ---- Compliance (protected) ----
  compliance: {
    dashboard: '/compliance',
    list: '/compliance/list',
    reports: '/compliance/reports',
    audit: '/compliance/audit',
  },

  // ---- Attestation (protected) ----
  attestation: {
    list: '/attestations',
    // UNSUPPORTED: no page component exists for /attestations/create.
    // Referenced by AttestationListPage.jsx; kept so that link does not break,
    // but must not be registered until a component exists.
    create: '/attestations/create',
    detail: (id) => `/attestations/${id}`,
    // UNSUPPORTED: no page component exists for /attestations/:id/edit.
    // Referenced by AttestationDetailPage.jsx; kept so that link does not break,
    // but must not be registered until a component exists.
    edit: (id) => `/attestations/${id}/edit`,
  },
};

export default routes;

/*
 * CHANGES (routes.js cleanup)
 * ---------------------------
 * 1. DEDUPED: supervisor.dashboard and supervisor.queue both resolved to
 *    '/supervisor-verification-queue'. Removed supervisor.dashboard; kept
 *    supervisor.queue (the only one referenced, by SupervisorVerificationQueue.jsx).
 * 2. KEPT AS ALIASES: auth.orgRegister and auth.register both resolve to
 *    '/org-register'. routes.auth.register is referenced by LoginPage and
 *    VerifyEmailPage, so both constants are preserved as aliases of the same path.
 * 3. ADDED: organisation.settings(id) -> '/organisations/${id}/settings' to
 *    match the existing App.jsx registration (OrganisationSettingsPage). The
 *    constant was referenced by routes/index.js but missing from routes.js.
 * 4. FLAGGED UNSUPPORTED (kept, NOT to be registered in App.jsx): no real page
 *    component exists for these paths:
 *    - contribution.documents(id) -> /contributions/:id/documents (unreferenced)
 *    - programme.applications(id) -> /programmes/:id/applications (referenced)
 *    - attestation.create -> /attestations/create (referenced)
 *    - attestation.edit(id) -> /attestations/:id/edit (referenced)
 *    - public.grant(id) -> /public-grants/:id (unreferenced)
 *    - public.programme(id) -> /public-programmes/:id (unreferenced)
 * 5. All route helper functions (detail/edit/members/settings/applications/
 *    grant/programme/programmesEdit) interpolate the dynamic parameter
 *    correctly; no helper changes were required.
 * 6. No constants backed by an existing page component were removed. Export
 *    shape unchanged: export const routes = { ... }; export default routes;
 */

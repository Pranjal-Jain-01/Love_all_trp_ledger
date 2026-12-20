// Route definitions for the application
export const routes = {
  auth: {
    login: '/',
    fieldLogin: '/field-login',
    forgotPassword: '/forgot-password',
    resetPassword: '/reset-password',
    verifyEmail: '/verify-email',
    orgRegister: '/org-register',
    docUpload: '/doc-upload',
  },
  admin: {
    dashboard: '/admin-dashboard',
    orgProfile: '/admin-org-profile',
    employees: '/admin-employees',
    employeesSplit: '/admin-employees-split',
    programmes: '/admin-programmes',
    assignments: '/admin-assignments',
    users: '/admin-users',
    settings: '/admin-settings',
    analytics: '/admin-analytics',
    documents: '/admin-documents',
    organisations: '/admin-organisations',
    ledgerReceipt: '/ledger-receipt/:eventId',
  },
  finance: {
    dashboard: '/finance-dashboard',
    contributions: '/finance-contributions',
    transfers: '/finance-transfers',
    expenseNew: '/finance-expense-new',
  },
  field: {
    dashboard: '/field-dashboard',
    submissions: '/field-submissions',
    submitActivity: '/field-submit-activity',
  },
  verifier: {
    dashboard: '/verifier-dashboard',
    centre: '/verifier-centre',
  },
  public: {
    ledger: '/public-ledger',
    traceability: '/public-traceability',
    grants: '/public-grants',
    programmes: '/public-programmes',
    home: '/public-home',
    about: '/public-about',
    contact: '/public-contact',
  },
};

export default routes;
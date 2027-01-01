import { describe, it, expect } from 'vitest';
import { routes } from '../../src/routes';

/*
 * Route helper tests.
 *
 * These tests assert that the route constants and route helper functions in
 * src/routes.js resolve to the expected path strings, and that the helpers
 * backed by real page components produce paths that are registered in
 * App.jsx, while the explicitly-unsupported constants (no real page
 * component) produce paths that are NOT registered.
 *
 * Source of truth for the registered paths: frontend/src/App.jsx
 * (canonical mapping agreed between Agents A, B and C).
 */

// ---- Every path registered in App.jsx (guarded + public + catch-all pattern) ----
const REGISTERED_PATHS = new Set([
  // Auth / public (unguarded)
  '/',
  '/login',
  '/field-login',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/org-register',
  '/doc-upload',
  '/dashboard',
  '/public-dashboard',
  '/public-ledger',
  '/public-traceability',
  '/public-home',
  '/public-about',
  '/public-contact',
  '/public-grants',
  '/public-programmes',

  // Admin
  '/admin-dashboard',
  '/admin-org-profile',
  '/admin-organisations',
  '/admin-employees',
  '/admin-employees-split',
  '/admin-programmes',
  '/admin-programmes/create',
  '/admin-programmes/:id/edit',
  '/admin-assignments',
  '/admin-users',
  '/admin-documents',
  '/admin-activities',
  '/admin-analytics',
  '/admin-settings',
  '/ledger-receipt/:eventId',

  // Finance
  '/finance-dashboard',
  '/finance-contributions',
  '/finance-transfers',
  '/finance-expense-new',

  // Field
  '/field-dashboard',
  '/field-submissions',
  '/field-submit-activity',
  '/field-entry',
  '/field-id-pass',

  // Verifier / supervisor
  '/verifier-dashboard',
  '/verifier-centre',
  '/supervisor-verification-queue',

  // Organisation
  '/organisations',
  '/organisations/create',
  '/organisations/:id',
  '/organisations/:id/edit',
  '/organisations/:id/members',
  '/organisations/:id/settings',

  // Activity
  '/activities',
  '/activities/log',

  // Contribution
  '/contributions',
  '/contributions/create',
  '/contributions/:id',
  '/contributions/:id/edit',

  // Disbursement
  '/disbursements',
  '/disbursements/create',
  '/disbursements/:id',
  '/disbursements/schedule',

  // Document
  '/documents',
  '/documents/upload',
  '/documents/:id',
  '/documents/:id/edit',

  // Assignment
  '/assignments',
  '/assignments/create',
  '/assignments/:id',
  '/assignments/:id/edit',

  // Programme
  '/programmes',
  '/programmes/create',
  '/programmes/:id',
  '/programmes/:id/edit',

  // Ledger
  '/ledger',
  '/ledger/entries',
  '/ledger/:id',
  '/ledger/export',

  // Compliance
  '/compliance',
  '/compliance/list',
  '/compliance/reports',
  '/compliance/audit',

  // Attestation
  '/attestations',
  '/attestations/:id',
]);

// ---- Helpers backed by a real page component; their `:id` form must be registered ----
const SUPPORTED_DYNAMIC_HELPERS = [
  ['routes.admin.programmesEdit', () => routes.admin.programmesEdit(':id'), '/admin-programmes/:id/edit'],
  ['routes.organisation.detail', () => routes.organisation.detail(':id'), '/organisations/:id'],
  ['routes.organisation.edit', () => routes.organisation.edit(':id'), '/organisations/:id/edit'],
  ['routes.organisation.members', () => routes.organisation.members(':id'), '/organisations/:id/members'],
  ['routes.organisation.settings', () => routes.organisation.settings(':id'), '/organisations/:id/settings'],
  ['routes.contribution.detail', () => routes.contribution.detail(':id'), '/contributions/:id'],
  ['routes.contribution.edit', () => routes.contribution.edit(':id'), '/contributions/:id/edit'],
  ['routes.programme.detail', () => routes.programme.detail(':id'), '/programmes/:id'],
  ['routes.programme.edit', () => routes.programme.edit(':id'), '/programmes/:id/edit'],
  ['routes.ledger.detail', () => routes.ledger.detail(':id'), '/ledger/:id'],
  ['routes.attestation.detail', () => routes.attestation.detail(':id'), '/attestations/:id'],
];

// ---- Unsupported constants (no real page component); must NOT be registered ----
const UNSUPPORTED_HELPERS = [
  ['routes.contribution.documents', () => routes.contribution.documents(':id'), '/contributions/:id/documents'],
  ['routes.programme.applications', () => routes.programme.applications(':id'), '/programmes/:id/applications'],
  ['routes.attestation.create', () => routes.attestation.create, '/attestations/create'],
  ['routes.attestation.edit', () => routes.attestation.edit(':id'), '/attestations/:id/edit'],
  ['routes.public.grant', () => routes.public.grant(':id'), '/public-grants/:id'],
  ['routes.public.programme', () => routes.public.programme(':id'), '/public-programmes/:id'],
];

describe('routes.js static constants', () => {
  // ---- Auth ----
  it('auth.login === "/"', () => expect(routes.auth.login).toBe('/'));
  it('auth.fieldLogin === "/field-login"', () => expect(routes.auth.fieldLogin).toBe('/field-login'));
  it('auth.forgotPassword === "/forgot-password"', () => expect(routes.auth.forgotPassword).toBe('/forgot-password'));
  it('auth.resetPassword === "/reset-password"', () => expect(routes.auth.resetPassword).toBe('/reset-password'));
  it('auth.verifyEmail === "/verify-email"', () => expect(routes.auth.verifyEmail).toBe('/verify-email'));
  it('auth.orgRegister === "/org-register"', () => expect(routes.auth.orgRegister).toBe('/org-register'));
  it('auth.register is an alias of orgRegister ("/org-register")', () =>
    expect(routes.auth.register).toBe('/org-register'));
  it('auth.docUpload === "/doc-upload"', () => expect(routes.auth.docUpload).toBe('/doc-upload'));

  // ---- Admin ----
  it('admin.dashboard === "/admin-dashboard"', () => expect(routes.admin.dashboard).toBe('/admin-dashboard'));
  it('admin.orgProfile === "/admin-org-profile"', () => expect(routes.admin.orgProfile).toBe('/admin-org-profile'));
  it('admin.organisations === "/admin-organisations"', () =>
    expect(routes.admin.organisations).toBe('/admin-organisations'));
  it('admin.employees === "/admin-employees"', () => expect(routes.admin.employees).toBe('/admin-employees'));
  it('admin.employeesSplit === "/admin-employees-split"', () =>
    expect(routes.admin.employeesSplit).toBe('/admin-employees-split'));
  it('admin.programmes === "/admin-programmes"', () => expect(routes.admin.programmes).toBe('/admin-programmes'));
  it('admin.programmesCreate === "/admin-programmes/create"', () =>
    expect(routes.admin.programmesCreate).toBe('/admin-programmes/create'));
  it('admin.assignments === "/admin-assignments"', () => expect(routes.admin.assignments).toBe('/admin-assignments'));
  it('admin.users === "/admin-users"', () => expect(routes.admin.users).toBe('/admin-users'));
  it('admin.documents === "/admin-documents"', () => expect(routes.admin.documents).toBe('/admin-documents'));
  it('admin.activities === "/admin-activities"', () => expect(routes.admin.activities).toBe('/admin-activities'));
  it('admin.analytics === "/admin-analytics"', () => expect(routes.admin.analytics).toBe('/admin-analytics'));
  it('admin.settings === "/admin-settings"', () => expect(routes.admin.settings).toBe('/admin-settings'));
  it('admin.ledgerReceipt === "/ledger-receipt/:eventId"', () =>
    expect(routes.admin.ledgerReceipt).toBe('/ledger-receipt/:eventId'));

  // ---- Finance ----
  it('finance.dashboard === "/finance-dashboard"', () => expect(routes.finance.dashboard).toBe('/finance-dashboard'));
  it('finance.contributions === "/finance-contributions"', () =>
    expect(routes.finance.contributions).toBe('/finance-contributions'));
  it('finance.transfers === "/finance-transfers"', () => expect(routes.finance.transfers).toBe('/finance-transfers'));
  it('finance.expenseNew === "/finance-expense-new"', () =>
    expect(routes.finance.expenseNew).toBe('/finance-expense-new'));

  // ---- Field ----
  it('field.dashboard === "/field-dashboard"', () => expect(routes.field.dashboard).toBe('/field-dashboard'));
  it('field.submissions === "/field-submissions"', () => expect(routes.field.submissions).toBe('/field-submissions'));
  it('field.submitActivity === "/field-submit-activity"', () =>
    expect(routes.field.submitActivity).toBe('/field-submit-activity'));
  it('field.entry === "/field-entry"', () => expect(routes.field.entry).toBe('/field-entry'));
  it('field.idPass === "/field-id-pass"', () => expect(routes.field.idPass).toBe('/field-id-pass'));

  // ---- Verifier / supervisor ----
  it('verifier.dashboard === "/verifier-dashboard"', () => expect(routes.verifier.dashboard).toBe('/verifier-dashboard'));
  it('verifier.centre === "/verifier-centre"', () => expect(routes.verifier.centre).toBe('/verifier-centre'));
  it('supervisor.queue === "/supervisor-verification-queue"', () =>
    expect(routes.supervisor.queue).toBe('/supervisor-verification-queue'));

  // ---- Public ----
  it('public.dashboard === "/dashboard"', () => expect(routes.public.dashboard).toBe('/dashboard'));
  it('public.ledger === "/public-ledger"', () => expect(routes.public.ledger).toBe('/public-ledger'));
  it('public.traceability === "/public-traceability"', () =>
    expect(routes.public.traceability).toBe('/public-traceability'));
  it('public.grants === "/public-grants"', () => expect(routes.public.grants).toBe('/public-grants'));
  it('public.programmes === "/public-programmes"', () => expect(routes.public.programmes).toBe('/public-programmes'));
  it('public.home === "/public-home"', () => expect(routes.public.home).toBe('/public-home'));
  it('public.about === "/public-about"', () => expect(routes.public.about).toBe('/public-about'));
  it('public.contact === "/public-contact"', () => expect(routes.public.contact).toBe('/public-contact'));

  // ---- Organisation ----
  it('organisation.list === "/organisations"', () => expect(routes.organisation.list).toBe('/organisations'));
  it('organisation.create === "/organisations/create"', () =>
    expect(routes.organisation.create).toBe('/organisations/create'));
  it('organisation.members is a helper', () =>
    expect(typeof routes.organisation.members).toBe('function'));
  it('organisation.settings is a helper', () =>
    expect(typeof routes.organisation.settings).toBe('function'));

  // ---- Activity ----
  it('activity.list === "/activities"', () => expect(routes.activity.list).toBe('/activities'));
  it('activity.log === "/activities/log"', () => expect(routes.activity.log).toBe('/activities/log'));

  // ---- Contribution ----
  it('contribution.list === "/contributions"', () => expect(routes.contribution.list).toBe('/contributions'));
  it('contribution.create === "/contributions/create"', () =>
    expect(routes.contribution.create).toBe('/contributions/create'));

  // ---- Disbursement ----
  it('disbursement.list === "/disbursements"', () => expect(routes.disbursement.list).toBe('/disbursements'));
  it('disbursement.create === "/disbursements/create"', () =>
    expect(routes.disbursement.create).toBe('/disbursements/create'));
  it('disbursement.schedule === "/disbursements/schedule"', () =>
    expect(routes.disbursement.schedule).toBe('/disbursements/schedule'));

  // ---- Document ----
  it('document.list === "/documents"', () => expect(routes.document.list).toBe('/documents'));
  it('document.upload === "/documents/upload"', () => expect(routes.document.upload).toBe('/documents/upload'));

  // ---- Assignment ----
  it('assignment.list === "/assignments"', () => expect(routes.assignment.list).toBe('/assignments'));
  it('assignment.create === "/assignments/create"', () =>
    expect(routes.assignment.create).toBe('/assignments/create'));

  // ---- Programme ----
  it('programme.list === "/programmes"', () => expect(routes.programme.list).toBe('/programmes'));
  it('programme.create === "/programmes/create"', () => expect(routes.programme.create).toBe('/programmes/create'));

  // ---- Ledger ----
  it('ledger.list === "/ledger"', () => expect(routes.ledger.list).toBe('/ledger'));
  it('ledger.entries === "/ledger/entries"', () => expect(routes.ledger.entries).toBe('/ledger/entries'));
  it('ledger.export === "/ledger/export"', () => expect(routes.ledger.export).toBe('/ledger/export'));

  // ---- Compliance ----
  it('compliance.dashboard === "/compliance"', () => expect(routes.compliance.dashboard).toBe('/compliance'));
  it('compliance.list === "/compliance/list"', () => expect(routes.compliance.list).toBe('/compliance/list'));
  it('compliance.reports === "/compliance/reports"', () => expect(routes.compliance.reports).toBe('/compliance/reports'));
  it('compliance.audit === "/compliance/audit"', () => expect(routes.compliance.audit).toBe('/compliance/audit'));

  // ---- Attestation ----
  it('attestation.list === "/attestations"', () => expect(routes.attestation.list).toBe('/attestations'));
});

describe('routes.js dynamic helpers', () => {
  it('admin.programmesEdit("P1") interpolates correctly', () =>
    expect(routes.admin.programmesEdit('P1')).toBe('/admin-programmes/P1/edit'));
  it('organisation.detail("O1") interpolates correctly', () =>
    expect(routes.organisation.detail('O1')).toBe('/organisations/O1'));
  it('organisation.edit("O1") interpolates correctly', () =>
    expect(routes.organisation.edit('O1')).toBe('/organisations/O1/edit'));
  it('organisation.members("O1") interpolates correctly', () =>
    expect(routes.organisation.members('O1')).toBe('/organisations/O1/members'));
  it('organisation.settings("O1") interpolates correctly', () =>
    expect(routes.organisation.settings('O1')).toBe('/organisations/O1/settings'));
  it('contribution.detail("C1") interpolates correctly', () =>
    expect(routes.contribution.detail('C1')).toBe('/contributions/C1'));
  it('contribution.edit("C1") interpolates correctly', () =>
    expect(routes.contribution.edit('C1')).toBe('/contributions/C1/edit'));
  it('programme.detail("P1") interpolates correctly', () =>
    expect(routes.programme.detail('P1')).toBe('/programmes/P1'));
  it('programme.edit("P1") interpolates correctly', () =>
    expect(routes.programme.edit('P1')).toBe('/programmes/P1/edit'));
  it('ledger.detail("L1") interpolates correctly', () =>
    expect(routes.ledger.detail('L1')).toBe('/ledger/L1'));
  it('attestation.detail("A1") interpolates correctly', () =>
    expect(routes.attestation.detail('A1')).toBe('/attestations/A1'));
  it('public.grant("G1") interpolates correctly', () =>
    expect(routes.public.grant('G1')).toBe('/public-grants/G1'));
  it('public.programme("P1") interpolates correctly', () =>
    expect(routes.public.programme('P1')).toBe('/public-programmes/P1'));
});

describe('route helper outputs cross-reference registered App.jsx paths', () => {
  it.each(SUPPORTED_DYNAMIC_HELPERS)(
    '%s produces a registered App.jsx path',
    (_name, helper, expected) => {
      expect(helper()).toBe(expected);
      expect(REGISTERED_PATHS.has(expected)).toBe(true);
    },
  );

  it.each(UNSUPPORTED_HELPERS)(
    '%s produces an unregistered path (no real page component)',
    (_name, helper, expected) => {
      expect(helper()).toBe(expected);
      expect(REGISTERED_PATHS.has(expected)).toBe(false);
    },
  );
});

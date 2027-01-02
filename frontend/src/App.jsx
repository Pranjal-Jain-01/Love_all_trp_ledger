// Main App Component
// Entry point with providers and routing

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OrganisationProvider } from './context/OrganisationContext';
import { ASIPLoginPage } from './pages/auth/ASIPLoginPage';
import { FieldworkLoginPage } from './pages/auth/FieldworkLoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { OrgRegisterPage } from './pages/auth/OrgRegisterPage';
import { DocUploadPage } from './pages/documents/DocUploadPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrgProfilePage } from './pages/admin/AdminOrgProfilePage';
import { AdminOrganisationsPage } from './pages/admin/AdminOrganisationsPage';
import { AdminEmployeesPage } from './pages/admin/AdminEmployeesPage';
import { AdminEmployeesSplitPage } from './pages/admin/AdminEmployeesSplitPage';
import { AdminProgrammesPage } from './pages/admin/AdminProgrammesPage';
import { AdminProgrammeFormPage } from './pages/admin/ProgrammeFormPage';
import { AdminAssignmentsPage } from './pages/admin/AdminAssignmentsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage';
import { AdminActivitiesPage } from './pages/admin/AdminActivitiesPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { LedgerReceiptPage } from './pages/ledger/LedgerReceiptPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { FinanceDashboardPage } from './pages/finance/FinanceDashboardPage';
import { FinanceContributionsPage } from './pages/finance/FinanceContributionsPage';
import { FinanceTransfersPage } from './pages/finance/FinanceTransfersPage';
import { FinanceExpenseNewPage } from './pages/finance/FinanceExpenseNewPage';
import { FieldDashboardPage } from './pages/field/FieldDashboardPage';
import { FieldSubmissionsPage } from './pages/field/FieldSubmissionsPage';
import { FieldSubmitActivityPage } from './pages/field/FieldSubmitActivityPage';
import { FieldEntryPage } from './pages/field/FieldEntryPage';
import { FieldIDPass } from './pages/field/FieldIDPass';
import { VerifierDashboardPage } from './pages/verifier/VerifierDashboardPage';
import { VerifierCentrePage } from './pages/verifier/VerifierCentrePage';
import { SupervisorVerificationQueue } from './pages/supervisor/SupervisorVerificationQueue';
import { OrganisationListPage } from './pages/organisation/OrganisationListPage';
import { OrganisationFormPage } from './pages/organisation/OrganisationFormPage';
import { OrganisationDetailPage } from './pages/organisation/OrganisationDetailPage';
import { OrganisationMembersPage } from './pages/organisation/OrganisationMembersPage';
import { OrganisationSettingsPage } from './pages/organisation/OrganisationSettingsPage';
import { ActivityListPage } from './pages/activity/ActivityListPage';
import { ActivityLogPage } from './pages/activity/ActivityLogPage';
import { ContributionListPage } from './pages/contribution/ContributionListPage';
import { ContributionFormPage } from './pages/contribution/ContributionFormPage';
import { ContributionDetailPage } from './pages/contribution/ContributionDetailPage';
import { DisbursementListPage } from './pages/disbursement/DisbursementListPage';
import { DisbursementFormPage } from './pages/disbursement/DisbursementFormPage';
import { DisbursementDetailPage } from './pages/disbursement/DisbursementDetailPage';
import { DisbursementSchedulePage } from './pages/disbursement/DisbursementSchedulePage';
import { DocumentListPage } from './pages/document/DocumentListPage';
import { DocumentUploadPage } from './pages/document/DocumentUploadPage';
import { DocumentDetailPage } from './pages/document/DocumentDetailPage';
import { DocumentEditPage } from './pages/document/DocumentEditPage';
import { AssignmentListPage } from './pages/assignment/AssignmentListPage';
import { AssignmentFormPage } from './pages/assignment/AssignmentFormPage';
import { AssignmentDetailPage } from './pages/assignment/AssignmentDetailPage';
import { ProgrammeListPage } from './pages/programme/ProgrammeListPage';
import { ProgrammeFormPage } from './pages/programme/ProgrammeFormPage';
import { ProgrammeDetailPage } from './pages/programme/ProgrammeDetailPage';
import { LedgerListPage } from './pages/ledger/LedgerListPage';
import { LedgerEntriesPage } from './pages/ledger/LedgerEntriesPage';
import { LedgerDetailPage } from './pages/ledger/LedgerDetailPage';
import { LedgerExportPage } from './pages/ledger/LedgerExportPage';
import { ComplianceDashboardPage } from './pages/compliance/ComplianceDashboardPage';
import { ComplianceListPage } from './pages/compliance/ComplianceListPage';
import { ComplianceReportsPage } from './pages/compliance/ComplianceReportsPage';
import { ComplianceAuditPage } from './pages/compliance/ComplianceAuditPage';
import { AttestationListPage } from './pages/attestation/AttestationListPage';
import { AttestationDetailPage } from './pages/attestation/AttestationDetailPage';
import { PublicDashboardPage } from './pages/public/PublicDashboardPage';
import { PublicLedgerPage } from './pages/public/PublicLedgerPage';
import { PublicTraceabilityPage } from './pages/public/PublicTraceabilityPage';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { PublicGrantsPage } from './pages/public/PublicGrantsPage';
import { PublicProgrammesPage } from './pages/public/PublicProgrammesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OrganisationProvider>
          <Routes>
            {/* Auth routes (public) */}
            <Route path="/" element={<ASIPLoginPage />} />
            <Route path="/login" element={<ASIPLoginPage />} />
            <Route path="/field-login" element={<FieldworkLoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/org-register" element={<OrgRegisterPage />} />
            <Route path="/doc-upload" element={<DocUploadPage />} />

            {/* Admin routes (protected) */}
            <Route path="/admin-dashboard" element={<ProtectedRoute requiredPermission="admin-dashboard"><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin-org-profile" element={<ProtectedRoute requiredPermission="admin-org-profile"><AdminOrgProfilePage /></ProtectedRoute>} />
            <Route path="/admin-organisations" element={<ProtectedRoute requiredPermission="admin-organisations"><AdminOrganisationsPage /></ProtectedRoute>} />
            <Route path="/admin-employees" element={<ProtectedRoute requiredPermission="admin-employees"><AdminEmployeesPage /></ProtectedRoute>} />
            <Route path="/admin-employees-split" element={<ProtectedRoute requiredPermission="admin-employees-split"><AdminEmployeesSplitPage /></ProtectedRoute>} />
            <Route path="/admin-programmes" element={<ProtectedRoute requiredPermission="admin-programmes"><AdminProgrammesPage /></ProtectedRoute>} />
            <Route path="/admin-programmes/create" element={<ProtectedRoute requiredPermission="admin-programmes-create"><AdminProgrammeFormPage /></ProtectedRoute>} />
            <Route path="/admin-programmes/:id/edit" element={<ProtectedRoute requiredPermission="admin-programmes-edit"><AdminProgrammeFormPage /></ProtectedRoute>} />
            <Route path="/admin-assignments" element={<ProtectedRoute requiredPermission="admin-assignments"><AdminAssignmentsPage /></ProtectedRoute>} />
            <Route path="/admin-users" element={<ProtectedRoute requiredPermission="admin-users"><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin-documents" element={<ProtectedRoute requiredPermission="admin-documents"><AdminDocumentsPage /></ProtectedRoute>} />
            <Route path="/admin-activities" element={<ProtectedRoute requiredPermission="admin-activities"><AdminActivitiesPage /></ProtectedRoute>} />
            <Route path="/admin-analytics" element={<ProtectedRoute requiredPermission="admin-analytics"><AdminAnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin-settings" element={<ProtectedRoute requiredPermission="admin-settings"><AdminSettingsPage /></ProtectedRoute>} />
            <Route path="/ledger-receipt/:eventId" element={<ProtectedRoute requiredPermission="admin-documents"><LedgerReceiptPage /></ProtectedRoute>} />

            {/* Finance routes (protected) */}
            <Route path="/finance-dashboard" element={<ProtectedRoute requiredPermission="finance-dashboard"><FinanceDashboardPage /></ProtectedRoute>} />
            <Route path="/finance-contributions" element={<ProtectedRoute requiredPermission="finance-contributions"><FinanceContributionsPage /></ProtectedRoute>} />
            <Route path="/finance-transfers" element={<ProtectedRoute requiredPermission="finance-transfers"><FinanceTransfersPage /></ProtectedRoute>} />
            <Route path="/finance-expense-new" element={<ProtectedRoute requiredPermission="finance-expense-new"><FinanceExpenseNewPage /></ProtectedRoute>} />

            {/* Field routes (protected) */}
            <Route path="/field-dashboard" element={<ProtectedRoute requiredPermission="field-dashboard"><FieldDashboardPage /></ProtectedRoute>} />
            <Route path="/field-submissions" element={<ProtectedRoute requiredPermission="field-submissions"><FieldSubmissionsPage /></ProtectedRoute>} />
            <Route path="/field-submit-activity" element={<ProtectedRoute requiredPermission="field-submit-activity"><FieldSubmitActivityPage /></ProtectedRoute>} />
            <Route path="/field-entry" element={<ProtectedRoute requiredPermission="field-entry"><FieldEntryPage /></ProtectedRoute>} />
            <Route path="/field-id-pass" element={<ProtectedRoute requiredPermission="field-id-pass"><FieldIDPass /></ProtectedRoute>} />

            {/* Verifier routes (protected) */}
            <Route path="/verifier-dashboard" element={<ProtectedRoute requiredPermission="verifier-dashboard"><VerifierDashboardPage /></ProtectedRoute>} />
            <Route path="/verifier-centre" element={<ProtectedRoute requiredPermission="verifier-centre"><VerifierCentrePage /></ProtectedRoute>} />

            {/* Supervisor routes (protected) */}
            <Route path="/supervisor-verification-queue" element={<ProtectedRoute requiredPermission="supervisor-verification-queue"><SupervisorVerificationQueue /></ProtectedRoute>} />

            {/* Organisation routes (protected) */}
            <Route path="/organisations" element={<ProtectedRoute requiredPermission="organisations"><OrganisationListPage /></ProtectedRoute>} />
            <Route path="/organisations/create" element={<ProtectedRoute requiredPermission="organisations-create"><OrganisationFormPage /></ProtectedRoute>} />
            <Route path="/organisations/:id" element={<ProtectedRoute requiredPermission="organisations-detail"><OrganisationDetailPage /></ProtectedRoute>} />
            <Route path="/organisations/:id/edit" element={<ProtectedRoute requiredPermission="organisations-edit"><OrganisationFormPage /></ProtectedRoute>} />
            <Route path="/organisations/:id/members" element={<ProtectedRoute requiredPermission="organisations-members"><OrganisationMembersPage /></ProtectedRoute>} />
            <Route path="/organisations/:id/settings" element={<ProtectedRoute requiredPermission="organisations-settings"><OrganisationSettingsPage /></ProtectedRoute>} />

            {/* Activity routes (protected) */}
            <Route path="/activities" element={<ProtectedRoute requiredPermission="activities"><ActivityListPage /></ProtectedRoute>} />
            <Route path="/activities/log" element={<ProtectedRoute requiredPermission="activities-log"><ActivityLogPage /></ProtectedRoute>} />

            {/* Contribution routes (protected) */}
            <Route path="/contributions" element={<ProtectedRoute requiredPermission="contributions"><ContributionListPage /></ProtectedRoute>} />
            <Route path="/contributions/create" element={<ProtectedRoute requiredPermission="contributions-create"><ContributionFormPage /></ProtectedRoute>} />
            <Route path="/contributions/:id" element={<ProtectedRoute requiredPermission="contributions-detail"><ContributionDetailPage /></ProtectedRoute>} />
            <Route path="/contributions/:id/edit" element={<ProtectedRoute requiredPermission="contributions-edit"><ContributionFormPage /></ProtectedRoute>} />

            {/* Disbursement routes (protected) */}
            <Route path="/disbursements" element={<ProtectedRoute requiredPermission="disbursements"><DisbursementListPage /></ProtectedRoute>} />
            <Route path="/disbursements/create" element={<ProtectedRoute requiredPermission="disbursements-create"><DisbursementFormPage /></ProtectedRoute>} />
            <Route path="/disbursements/:id" element={<ProtectedRoute requiredPermission="disbursements-detail"><DisbursementDetailPage /></ProtectedRoute>} />
            <Route path="/disbursements/schedule" element={<ProtectedRoute requiredPermission="disbursements-schedule"><DisbursementSchedulePage /></ProtectedRoute>} />

            {/* Document routes (protected) */}
            <Route path="/documents" element={<ProtectedRoute requiredPermission="documents"><DocumentListPage /></ProtectedRoute>} />
            <Route path="/documents/upload" element={<ProtectedRoute requiredPermission="documents-upload"><DocumentUploadPage /></ProtectedRoute>} />
            <Route path="/documents/:id" element={<ProtectedRoute requiredPermission="documents-detail"><DocumentDetailPage /></ProtectedRoute>} />
            <Route path="/documents/:id/edit" element={<ProtectedRoute requiredPermission="documents-edit"><DocumentEditPage /></ProtectedRoute>} />

            {/* Assignment routes (protected) */}
            <Route path="/assignments" element={<ProtectedRoute requiredPermission="assignments"><AssignmentListPage /></ProtectedRoute>} />
            <Route path="/assignments/create" element={<ProtectedRoute requiredPermission="assignments-create"><AssignmentFormPage /></ProtectedRoute>} />
            <Route path="/assignments/:id" element={<ProtectedRoute requiredPermission="assignments-detail"><AssignmentDetailPage /></ProtectedRoute>} />
            <Route path="/assignments/:id/edit" element={<ProtectedRoute requiredPermission="assignments-edit"><AssignmentFormPage /></ProtectedRoute>} />

            {/* Programme routes (protected) */}
            <Route path="/programmes" element={<ProtectedRoute requiredPermission="programmes"><ProgrammeListPage /></ProtectedRoute>} />
            <Route path="/programmes/create" element={<ProtectedRoute requiredPermission="programmes-create"><ProgrammeFormPage /></ProtectedRoute>} />
            <Route path="/programmes/:id" element={<ProtectedRoute requiredPermission="programmes-detail"><ProgrammeDetailPage /></ProtectedRoute>} />
            <Route path="/programmes/:id/edit" element={<ProtectedRoute requiredPermission="programmes-edit"><ProgrammeFormPage /></ProtectedRoute>} />

            {/* Ledger routes (protected) */}
            <Route path="/ledger" element={<ProtectedRoute requiredPermission="ledger"><LedgerListPage /></ProtectedRoute>} />
            <Route path="/ledger/entries" element={<ProtectedRoute requiredPermission="ledger-entries"><LedgerEntriesPage /></ProtectedRoute>} />
            <Route path="/ledger/export" element={<ProtectedRoute requiredPermission="ledger-export"><LedgerExportPage /></ProtectedRoute>} />
            <Route path="/ledger/:id" element={<ProtectedRoute requiredPermission="ledger-detail"><LedgerDetailPage /></ProtectedRoute>} />

            {/* Compliance routes (protected) */}
            <Route path="/compliance" element={<ProtectedRoute requiredPermission="compliance"><ComplianceDashboardPage /></ProtectedRoute>} />
            <Route path="/compliance/list" element={<ProtectedRoute requiredPermission="compliance-list"><ComplianceListPage /></ProtectedRoute>} />
            <Route path="/compliance/reports" element={<ProtectedRoute requiredPermission="compliance-reports"><ComplianceReportsPage /></ProtectedRoute>} />
            <Route path="/compliance/audit" element={<ProtectedRoute requiredPermission="compliance-audit"><ComplianceAuditPage /></ProtectedRoute>} />

            {/* Attestation routes (protected) */}
            <Route path="/attestations" element={<ProtectedRoute requiredPermission="attestations"><AttestationListPage /></ProtectedRoute>} />
            <Route path="/attestations/:id" element={<ProtectedRoute requiredPermission="attestations-detail"><AttestationDetailPage /></ProtectedRoute>} />

            {/* Public routes (unguarded) */}
            <Route path="/dashboard" element={<PublicDashboardPage />} />
            <Route path="/public-dashboard" element={<PublicDashboardPage />} />
            <Route path="/public-ledger" element={<PublicLedgerPage />} />
            <Route path="/public-traceability" element={<PublicTraceabilityPage />} />
            <Route path="/public-home" element={<HomePage />} />
            <Route path="/public-about" element={<AboutPage />} />
            <Route path="/public-contact" element={<ContactPage />} />
            <Route path="/public-grants" element={<PublicGrantsPage />} />
            <Route path="/public-programmes" element={<PublicProgrammesPage />} />

            {/* Not found (replaces the old catch-all redirect to login) */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </OrganisationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

/*
REGISTRATION SUMMARY
====================
Total routes registered: 83
  - Guarded (ProtectedRoute): 65
  - Unguarded (auth + public + not-found): 18
    (8 auth: /, /login, /field-login, /forgot-password, /reset-password,
     /verify-email, /org-register, /doc-upload;
     9 public: /dashboard, /public-dashboard, /public-ledger,
     /public-traceability, /public-home, /public-about, /public-contact,
     /public-grants, /public-programmes; plus /* -> NotFoundPage)

Routes intentionally NOT registered (no real page component exists):
  - /contributions/:id/documents            (no ContributionDocumentsPage)
  - /programmes/:id/applications            (no ProgrammeApplicationsPage)
  - /attestations/create                    (no component)
  - /attestations/:id/edit                  (no component)
  - /public-grants/:id                      (no detail component)
  - /public-programmes/:id                  (no detail component)

These remain as route constants in routes.js only; no <Route> elements were
added for them, and no dummy pages were created. Unknown URLs now render
NotFoundPage instead of silently redirecting to login.
*/

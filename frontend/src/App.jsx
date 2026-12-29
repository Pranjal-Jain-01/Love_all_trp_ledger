// Main App Component
// Entry point with providers and routing

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OrganisationProvider } from './context/OrganisationContext';
import { ASIPLoginPage } from './pages/auth/ASIPLoginPage';
import { FieldworkLoginPage } from './pages/auth/FieldworkLoginPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { OrgRegisterPage } from './pages/auth/OrgRegisterPage';
import { AdminEmployeesPage } from './pages/admin/AdminEmployeesPage';
import { AdminEmployeesSplitPage } from './pages/admin/AdminEmployeesSplitPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrgProfilePage } from './pages/admin/AdminOrgProfilePage';
import { AdminOrganisationsPage } from './pages/admin/AdminOrganisationsPage';
import { AdminProgrammesPage } from './pages/admin/AdminProgrammesPage';
import { AdminProgrammeFormPage } from './pages/admin/ProgrammeFormPage';
import { AdminAssignmentsPage } from './pages/admin/AdminAssignmentsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminDocumentsPage } from './pages/admin/AdminDocumentsPage';
import { AdminActivitiesPage } from './pages/admin/AdminActivitiesPage';
import { LedgerReceiptPage } from './pages/ledger/LedgerReceiptPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { FinanceDashboardPage } from './pages/finance/FinanceDashboardPage';
import { FinanceContributionsPage } from './pages/finance/FinanceContributionsPage';
import { FinanceTransfersPage } from './pages/finance/FinanceTransfersPage';
import { FinanceExpenseNewPage } from './pages/finance/FinanceExpenseNewPage';
import { FieldSubmissionsPage } from './pages/field/FieldSubmissionsPage';
import { FieldDashboardPage } from './pages/field/FieldDashboardPage';
import { FieldSubmitActivityPage } from './pages/field/FieldSubmitActivityPage';
import { FieldIDPass } from './pages/field/FieldIDPass';
import { FieldEntryPage } from './pages/field/FieldEntryPage';
import { OrganisationListPage } from './pages/organisation/OrganisationListPage';
import { OrganisationDetailPage } from './pages/organisation/OrganisationDetailPage';
import { OrganisationFormPage } from './pages/organisation/OrganisationFormPage';
import { OrganisationMembersPage } from './pages/organisation/OrganisationMembersPage';
import { OrganisationSettingsPage } from './pages/organisation/OrganisationSettingsPage';
import { VerifierCentrePage } from './pages/verifier/VerifierCentrePage';
import { VerifierDashboardPage } from './pages/verifier/VerifierDashboardPage';
import { SupervisorVerificationQueue } from './pages/supervisor/SupervisorVerificationQueue';
import { PublicDashboardPage } from './pages/public/PublicDashboardPage';
import { PublicLedgerPage } from './pages/public/PublicLedgerPage';
import { PublicTraceabilityPage } from './pages/public/PublicTraceabilityPage';
import { DocUploadPage } from './pages/documents/DocUploadPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OrganisationProvider>
          <Routes>
            {/* Auth Routes */}
            <Route path="/" element={<ASIPLoginPage />} />
            <Route path="/login" element={<ASIPLoginPage />} />
            <Route path="/field-login" element={<FieldworkLoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/org-register" element={<OrgRegisterPage />} />
            <Route path="/doc-upload" element={<DocUploadPage />} />

            {/* Admin Routes */}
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
            <Route path="/ledger-receipt/:eventId" element={<ProtectedRoute requiredPermission="admin-documents"><LedgerReceiptPage /></ProtectedRoute>} />
            <Route path="/verifier-dashboard" element={<VerifierDashboardPage />} />
            <Route path="/verifier-centre" element={<VerifierCentrePage />} />
            <Route
              path="/supervisor-verification-queue"
              element={
                <ProtectedRoute requiredPermission="supervisor-verification-queue">
                  <SupervisorVerificationQueue />
                </ProtectedRoute>
              }
            />
            <Route path="/admin-analytics" element={<ProtectedRoute requiredPermission="admin-analytics"><AdminAnalyticsPage /></ProtectedRoute>} />
            <Route path="/admin-settings" element={<ProtectedRoute requiredPermission="admin-settings"><AdminSettingsPage /></ProtectedRoute>} />

            {/* Finance Routes */}
            <Route path="/finance-dashboard" element={<FinanceDashboardPage />} />
            <Route path="/finance-contributions" element={<FinanceContributionsPage />} />
            <Route path="/finance-transfers" element={<FinanceTransfersPage />} />
            <Route path="/finance-expense-new" element={<FinanceExpenseNewPage />} />

            {/* Field Routes */}
            <Route path="/field-dashboard" element={<FieldDashboardPage />} />
            <Route path="/field-submissions" element={<FieldSubmissionsPage />} />
            <Route path="/field-submit-activity" element={<FieldSubmitActivityPage />} />
            <Route path="/field-entry" element={<ProtectedRoute requiredPermission="field-entry"><FieldEntryPage /></ProtectedRoute>} />
            <Route path="/field-id-pass" element={<FieldIDPass />} />

            {/* Organisation Routes */}
            <Route path="/organisations" element={<OrganisationListPage />} />
            <Route path="/organisations/create" element={<OrganisationFormPage />} />
            <Route path="/organisations/:id" element={<OrganisationDetailPage />} />
            <Route path="/organisations/:id/edit" element={<OrganisationFormPage />} />
            <Route path="/organisations/:id/members" element={<OrganisationMembersPage />} />
            <Route path="/organisations/:id/settings" element={<OrganisationSettingsPage />} />

            {/* Public Routes */}
            <Route path="/public-dashboard" element={<PublicDashboardPage />} />
            <Route path="/dashboard" element={<PublicDashboardPage />} />
            <Route path="/public-ledger" element={<PublicLedgerPage />} />
            <Route path="/public-traceability" element={<PublicTraceabilityPage />} />

            {/* Redirect any unknown routes to login */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </OrganisationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
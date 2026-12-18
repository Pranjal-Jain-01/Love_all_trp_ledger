// Main App Component
// Entry point with providers and routing

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { OrganisationProvider } from './context/OrganisationContext';
import { ASIPLoginPage } from './pages/auth/ASIPLoginPage';
import { FieldworkLoginPage } from './pages/auth/FieldworkLoginPage';
import { OrgRegisterPage } from './pages/auth/OrgRegisterPage';
import { AdminEmployeesPage } from './pages/admin/AdminEmployeesPage';
import { AdminEmployeesSplitPage } from './pages/admin/AdminEmployeesSplitPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrgProfilePage } from './pages/admin/AdminOrgProfilePage';
import { AdminProgrammesPage } from './pages/admin/AdminProgrammesPage';
import { AdminAssignmentsPage } from './pages/admin/AdminAssignmentsPage';
import { FinanceDashboardPage } from './pages/finance/FinanceDashboardPage';
import { FinanceContributionsPage } from './pages/finance/FinanceContributionsPage';
import { FinanceTransfersPage } from './pages/finance/FinanceTransfersPage';
import { FieldSubmissionsPage } from './pages/field/FieldSubmissionsPage';
import { FieldDashboardPage } from './pages/field/FieldDashboardPage';
import { FieldSubmitActivityPage } from './pages/field/FieldSubmitActivityPage';
import { PublicLedgerPage } from './pages/public/PublicLedgerPage';
import './App.css';

// Placeholder components for routes referenced in login page
function ForgotPassword() {
  return (
    <div className="p-8 bg-surface min-h-screen">
      <h1 className="font-headline text-headline-lg text-umber mb-4">Forgot Password</h1>
      <p className="text-on-surface-variant">Forgot Password - Coming Soon</p>
      <a href="/" className="mt-4 inline-block text-primary hover:underline">← Back to Login</a>
    </div>
  );
}

function DocUpload() {
  return (
    <div className="p-8 bg-surface min-h-screen">
      <h1 className="font-headline text-headline-lg text-umber mb-4">Document Upload</h1>
      <p className="text-on-surface-variant">Continue Pending Certificate Upload - Coming Soon</p>
      <a href="/" className="mt-4 inline-block text-primary hover:underline">← Back to Login</a>
    </div>
  );
}

function PublicTraceabilityPage() {
  return (
    <div className="p-8 bg-surface min-h-screen">
      <h1 className="font-headline text-headline-lg text-umber mb-4">Traceability Explorer</h1>
      <p className="text-on-surface-variant">Traceability Explorer - Coming Soon</p>
      <a href="/public-ledger" className="mt-4 inline-block text-primary hover:underline">← Back to Public Ledger</a>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OrganisationProvider>
          <Routes>
            {/* Auth Routes */}
            <Route path="/" element={<ASIPLoginPage />} />
            <Route path="/field-login" element={<FieldworkLoginPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/org-register" element={<OrgRegisterPage />} />
            <Route path="/doc-upload" element={<DocUpload />} />

            {/* Admin Routes */}
            <Route path="/admin-dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin-org-profile" element={<AdminOrgProfilePage />} />
            <Route path="/admin-employees" element={<AdminEmployeesPage />} />
            <Route path="/admin-employees-split" element={<AdminEmployeesSplitPage />} />
            <Route path="/admin-programmes" element={<AdminProgrammesPage />} />
            <Route path="/admin-assignments" element={<AdminAssignmentsPage />} />

            {/* Finance Routes */}
            <Route path="/finance-dashboard" element={<FinanceDashboardPage />} />
            <Route path="/finance-contributions" element={<FinanceContributionsPage />} />
            <Route path="/finance-transfers" element={<FinanceTransfersPage />} />

            {/* Field Routes */}
            <Route path="/field-dashboard" element={<FieldDashboardPage />} />
            <Route path="/field-submissions" element={<FieldSubmissionsPage />} />
            <Route path="/field-submit-activity" element={<FieldSubmitActivityPage />} />

            {/* Public Routes */}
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
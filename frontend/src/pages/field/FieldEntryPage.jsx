import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/api';
import { routes } from '../../routes';

// Field Entry Page - Meal Distribution Record Entry & Supervisor Approval
//
// Flow:
// 1. Field worker scans a QR code or enters a job ID
// 2. Records time, location, meal count, and photo
// 3. Submits the record (created as 'pending' - not yet verified)
// 4. Supervisor reviews pending records and approves or rejects
// 5. Only 'approved' records count as verified impact
//
// Server-side enforcement:
// - POST /api/prototype-ledger/meal-records always creates records as 'pending'
// - GET /api/prototype-ledger/meal-records/verified-impact returns only 'approved' records
// - PATCH /approve and /reject require supervisor role
//
// This is a SIMULATED prototype. All values are invented test data.

const SIMULATED_JOB_IDS = [
  { jobId: 'JOB-2026-MEAL-001', qrCode: 'QR-MEAL-2026-001-SIM', location: 'Simulated Community Kitchen North', mealCount: 40, time: '2026-12-19T09:00:00.000Z' },
  { jobId: 'JOB-2026-MEAL-002', qrCode: 'QR-MEAL-2026-002-SIM', location: 'Simulated Community Kitchen South', mealCount: 75, time: '2026-12-19T11:30:00.000Z' },
  { jobId: 'JOB-2026-MEAL-003', qrCode: 'QR-MEAL-2026-003-SIM', location: 'Simulated Community Kitchen East', mealCount: 30, time: '2026-12-19T14:00:00.000Z' },
  { jobId: 'JOB-2026-MEAL-004', qrCode: 'QR-MEAL-2026-004-SIM', location: 'Simulated Community Kitchen West', mealCount: 60, time: '2026-12-20T10:00:00.000Z' },
  { jobId: 'JOB-2026-MEAL-005', qrCode: 'QR-MEAL-2026-005-SIM', location: 'Simulated Community Kitchen Central', mealCount: 45, time: '2026-12-20T11:00:00.000Z' },
];

const APPROVAL_STATE_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
};

const APPROVAL_STATE_CLASSES = {
  pending: 'bg-warning-container text-on-warning-container',
  approved: 'bg-success-container text-on-success-container',
  rejected: 'bg-error-container text-on-error-container',
};

export function FieldEntryPage() {
  const { user, loading, isAuthenticated, selectedRole, setSelectedRole, USER_ROLES } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState('entry'); // 'entry' | 'supervisor' | 'success'
  const [formData, setFormData] = useState({
    jobId: '',
    qrCode: '',
    time: '',
    location: '',
    mealCount: '',
    photoUrl: '',
    notes: '',
  });
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [pendingRecords, setPendingRecords] = useState([]);
  const [verifiedImpact, setVerifiedImpact] = useState({ records: [], count: 0, totalMealsVerified: 0 });
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);

  // Ensure authenticated
  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated) {
      navigate(routes.auth.login);
    }
  }, [loading, isAuthenticated, navigate]);

  // Load supervisor data when in supervisor view
  useEffect(() => {
    if (view === 'supervisor') {
      loadSupervisorData();
    }
  }, [view]);

  const loadSupervisorData = useCallback(async () => {
    try {
      const [pendingRes, verifiedRes] = await Promise.all([
        apiClient.get('/prototype-ledger/meal-records', { approvalState: 'pending' }),
        apiClient.get('/prototype-ledger/meal-records/verified-impact'),
      ]);
      setPendingRecords(pendingRes.records || []);
      setVerifiedImpact(verifiedRes.records || []);
    } catch (err) {
      // Supervisor data may not be available if backend not running
      console.warn('Could not load supervisor data:', err.message);
    }
  }, []);

  const handleScanInputChange = (e) => {
    setScanInput(e.target.value);
  };

  const handleSimulatedScan = () => {
    const input = scanInput.trim().toUpperCase();
    if (!input) {
      setScanResult({ error: 'Please enter a QR code or Job ID' });
      return;
    }

    const match = SIMULATED_JOB_IDS.find(
      (j) => j.jobId.toUpperCase() === input || j.qrCode.toUpperCase() === input
    );

    if (match) {
      setScanResult({ match });
      setFormData(prev => ({
        ...prev,
        jobId: match.jobId,
        qrCode: match.qrCode,
        location: match.location,
        mealCount: match.mealCount,
        time: match.time,
      }));
    } else {
      setScanResult({ error: `No simulated record found for "${input}". Try one of: ${SIMULATED_JOB_IDS.map(j => j.jobId).join(', ')}` });
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseInt(value) || 0) : value,
    }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, photoUrl: URL.createObjectURL(file) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage('');
    setSubmitError('');

    try {
      const recordId = `MEAL-FIELD-${Date.now()}`;
      const response = await apiClient.post('/prototype-ledger/meal-records', {
        recordId,
        jobId: formData.jobId,
        qrCode: formData.qrCode,
        time: formData.time,
        location: formData.location,
        mealCount: formData.mealCount,
        photoAsset: formData.photoUrl || 'assets/sample-meal-photo-placeholder.svg',
        notes: formData.notes || 'Recorded via field entry (SIMULATED)',
      });
      setSubmitMessage(response.message || 'Record submitted successfully.');
      setView('success');
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit meal record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (recordId) => {
    try {
      await apiClient.patch(`/prototype-ledger/meal-records/${recordId}/approve`);
      await loadSupervisorData();
    } catch (err) {
      alert(`Failed to approve: ${err.message}`);
    }
  };

  const handleReject = async (recordId) => {
    try {
      await apiClient.patch(`/prototype-ledger/meal-records/${recordId}/reject`);
      await loadSupervisorData();
    } catch (err) {
      alert(`Failed to reject: ${err.message}`);
    }
  };

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setRoleSwitchOpen(false);
    if (role === USER_ROLES.SUPERVISOR) {
      setView('supervisor');
    } else {
      setView('entry');
    }
  };

  const isSupervisorRole = selectedRole === USER_ROLES.SUPERVISOR;
  const isFieldRole = selectedRole === USER_ROLES.FIELD_WORKER || !selectedRole;

  // Default to entry view for field workers, supervisor view for supervisors
  useEffect(() => {
    if (!loading && isAuthenticated) {
      if (isSupervisorRole) {
        setView('supervisor');
      } else {
        setView('entry');
      }
    }
  }, [isAuthenticated, loading, isSupervisorRole, selectedRole]);

  const navigationItems = [
    { path: '/field-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/field-entry', label: 'Meal Entry', icon: 'add_task' },
    { path: '/field-submissions', label: 'My Submissions', icon: 'fact_check' },
    { path: '/field-id-pass', label: 'ID Pass', icon: 'badge' },
  ];

  const breadcrumbs = [
    { label: 'Field Worker', href: '/field-dashboard' },
    { label: 'Meal Entry' },
  ];

  const worker = {
    name: (user && user.name) || 'Vikram Patil',
    id: (user && user.id) || 'EMP-042-019',
    organisation: (user && user.organisation) || 'Sahyadri Rural Trust',
    initials: (user && user.initials) || 'VP',
  };

  const roleBadge = {
    [USER_ROLES.FIELD_WORKER]: { label: 'FIELD WORKER', color: 'bg-primary-container text-on-primary-container' },
    [USER_ROLES.SUPERVISOR]: { label: 'SUPERVISOR', color: 'bg-umber-container text-on-umber-container' },
  };

  return (
    <PageLayout
      navigationItems={navigationItems}
      activeRoute="/field-entry"
      organisation={{ name: worker.organisation }}
      sidebarTitle="Field Operations"
      sidebarSubtitle="ASIP · Atria Foundation · SIMULATED"
      breadcrumbs={breadcrumbs}
      user={{ name: worker.name, role: (selectedRole || USER_ROLES.FIELD_WORKER), initials: worker.initials }}
      showSearch={false}
      profileMenuItems={[
        { href: '/', label: 'Sign Out' },
      ]}
    >
      {/* Role Switch Banner (Simulated Demo) */}
      <section
        aria-label="Simulated role switch"
        className="bg-warning-container border border-warning/40 rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">science</span>
          <div>
            <span className="font-label text-label-md text-on-warning-container font-medium">Simulated Demo — Role Switch</span>
            <p className="font-body text-body-sm text-on-warning-container/80 leading-snug">
              Switch between Field Worker and Supervisor roles to test the full entry → approval flow.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => handleRoleSwitch(USER_ROLES.FIELD_WORKER)}
            className={`px-3 py-1.5 rounded-md text-label-sm font-medium transition-colors ${
              selectedRole === USER_ROLES.FIELD_WORKER
                ? 'bg-warning text-on-warning'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-low'
            }`}
          >
            Field Worker
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch(USER_ROLES.SUPERVISOR)}
            className={`px-3 py-1.5 rounded-md text-label-sm font-medium transition-colors ${
              selectedRole === USER_ROLES.SUPERVISOR
                ? 'bg-warning text-on-warning'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-low'
            }`}
          >
            Supervisor
          </button>
        </div>
      </section>

      {/* Entry View: Field Worker */}
      {view === 'entry' && (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full ${roleBadge[USER_ROLES.FIELD_WORKER].color} font-label text-label-sm`}>
                  {roleBadge[USER_ROLES.FIELD_WORKER].label}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
                <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED</span>
              </div>
              <h1 className="font-headline text-headline-lg text-umber">Meal Distribution Entry</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Scan a QR code or enter a Job ID, then record time, location, meal count and photo.
                Records are created as <strong className="text-warning">pending</strong> and require supervisor approval.
              </p>
            </div>
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
              SIMULATED DATA
            </span>
          </div>

          {/* Submit Feedback */}
          {submitMessage && (
            <div id="entry-submitted" role="status" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container mb-gutter-md">
              <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
              <p className="font-body text-body-sm">{submitMessage}</p>
            </div>
          )}
          {submitError && (
            <div id="entry-error" role="alert" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container mb-gutter-md">
              <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">error</span>
              <p className="font-body text-body-sm">{submitError}</p>
            </div>
          )}

          {view === 'entry' && !submitMessage && (
            <>
              {/* Step 1: QR / Job ID Scan */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-title-lg text-umber">Step 1: Scan QR Code or Enter Job ID</h2>
                  <span className="font-label text-label-sm text-on-surface-variant">SIMULATED SCANNER</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-gutter-md">
                  <div className="flex-1">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">QR Code or Job ID</span>
                      <input
                        type="text"
                        value={scanInput}
                        onChange={handleScanInputChange}
                        placeholder="e.g. JOB-2026-MEAL-001 or QR-MEAL-2026-001-SIM"
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulatedScan}
                    disabled={submitting}
                    className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">qr_code_scanner</span>
                    <span>Scan</span>
                  </button>
                </div>

                {scanResult && (
                  <div
                    className={`p-gutter-md rounded-md flex items-center gap-gutter-sm ${
                      scanResult.error ? 'bg-error-container border border-error/25 text-on-error-container' : 'bg-success-container border border-success/25 text-on-success-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${scanResult.error ? 'text-error' : 'text-success'}`}
                      aria-hidden="true"
                    >
                      {scanResult.error ? 'error' : 'check_circle'}
                    </span>
                    <span className="font-body text-body-sm">{scanResult.error || `Recognised ${scanResult.match.jobId} — ${scanResult.location}`}</span>
                  </div>
                )}
              </section>

              {/* Step 2: Record Details */}
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-title-lg text-umber">Step 2: Record Meal Distribution Details</h2>
                  <span className="font-label text-label-sm text-on-surface-variant">FIELD RECORD</span>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">Job ID</span>
                      <input
                        type="text"
                        name="jobId"
                        value={formData.jobId}
                        onChange={handleFormChange}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">Time</span>
                      <input
                        type="datetime-local"
                        name="time"
                        value={formData.time ? formData.time.replace(/:\d{3}Z$/, '') : ''}
                        onChange={handleFormChange}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs md:col-span-2">
                      <span className="font-label text-label-lg text-on-surface">Location</span>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleFormChange}
                        placeholder="e.g. Simulated Community Kitchen North"
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">Meal Count</span>
                      <input
                        type="number"
                        name="mealCount"
                        value={formData.mealCount}
                        onChange={handleFormChange}
                        min="0"
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-lg text-on-surface">Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                    <label className="flex flex-col gap-gutter-xs md:col-span-2">
                      <span className="font-label text-label-lg text-on-surface">Notes</span>
                      <textarea
                        name="notes"
                        rows={2}
                        placeholder="Optional field notes (SIMULATED)"
                        value={formData.notes}
                        onChange={handleFormChange}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                      />
                    </label>
                  </div>

                  <div className="pt-gutter-md border-t border-outline-variant flex justify-end gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setView('entry')}
                      className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md border border-outline-variant text-umber hover:bg-surface-container-low font-label text-label-md transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cancel</span>
                      <span>Clear</span>
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !formData.jobId || !formData.time || !formData.location || !formData.mealCount}
                      className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
                      <span>Submit for Supervisor Approval</span>
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}

          {/* Success State */}
          {view === 'success' && (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col items-center justify-center text-center gap-gutter-lg">
              <div className="w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[40px] text-success" aria-hidden="true">check_circle</span>
              </div>
              <div>
                <h2 className="font-headline text-headline-lg text-umber">Record Submitted</h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Your meal distribution record has been submitted as <strong className="text-warning">pending</strong>.
                  It will count as verified impact only after a supervisor approves it.
                </p>
              </div>
              <a
                href="/field-dashboard"
                className="inline-flex items-center gap-1.5 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
                <span>Return to Dashboard</span>
              </a>
            </section>
          )}
        </>
      )}

      {/* Supervisor View */}
      {view === 'supervisor' && (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full ${roleBadge[USER_ROLES.SUPERVISOR].color} font-label text-label-sm`}>
                  {roleBadge[USER_ROLES.SUPERVISOR].label}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
                <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED</span>
              </div>
              <h1 className="font-headline text-headline-lg text-umber">Supervisor Review</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Review pending meal distribution records. Approve or reject each record.
                Only <strong className="text-success">approved</strong> records count as verified impact.
              </p>
            </div>
          </div>

          {/* Verified Impact Summary */}
          <section aria-label="Verified impact summary" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md mb-gutter-lg">
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
              <span className="font-label text-label-md text-on-surface-variant">Pending Records</span>
              <p className={`font-headline text-headline-lg ${'text-warning'} tabular-nums mt-gutter-xs`}>{pendingRecords.length}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Awaiting your review</span>
            </article>
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
              <span className="font-label text-label-md text-on-surface-variant">Approved (Verified Impact)</span>
              <p className={`font-headline text-headline-lg text-success tabular-nums mt-gutter-xs`}>{verifiedImpact.count}</p>
              <span className="font-body text-body-sm text-on-surface-variant">{verifiedImpact.totalMealsVerified} meals verified</span>
            </article>
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
              <span className="font-label text-label-md text-on-surface-variant">Rejected</span>
              <p className={`font-headline text-headline-lg text-error tabular-nums mt-gutter-xs`}>
                {pendingRecords.filter(r => r.approvalState === 'rejected').length}
              </p>
              <span className="font-body text-body-sm text-on-surface-variant">Not counted as impact</span>
            </article>
          </section>

          {/* Pending Records Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-umber">Pending Approval</h2>
              <span className="font-label text-label-sm text-on-surface-variant">{pendingRecords.length} record(s)</span>
            </div>

            {pendingRecords.length === 0 ? (
              <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">hourglass_empty</span>
                <p className="font-body text-body-md text-on-surface-variant">No pending records awaiting approval.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record ID</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Job ID</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Location</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Meal Count</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Time</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {pendingRecords.map((record, i) => (
                      <tr key={i} className="hover:bg-surface-container-low/50">
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.recordId}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{record.jobId}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{record.location}</td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.mealCount}</td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">{record.time}</td>
                        <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleApprove(record.recordId)}
                            className="px-3 py-1.5 rounded-md bg-success text-on-success text-label-sm font-medium hover:bg-success-hover transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(record.recordId)}
                            className="ml-2 px-3 py-1.5 rounded-md bg-error text-on-error text-label-sm font-medium hover:bg-error-hover transition-colors"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Verified Impact Records */}
          <section className="mt-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-lg text-umber">Verified Impact (Approved Only)</h2>
              <span className="font-label text-label-sm text-on-surface-variant">
                {verifiedImpact.count} record(s) · {verifiedImpact.totalMealsVerified} meals
              </span>
            </div>

            {verifiedImpact.count === 0 ? (
              <div className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">verified</span>
                <p className="font-body text-body-md text-on-surface-variant">No approved records yet. Approve pending records to count them as verified impact.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record ID</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Job ID</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Meal Count</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verified Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {verifiedImpact.map((record, i) => (
                      <tr key={i} className="hover:bg-surface-container-low/50">
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.recordId}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{record.jobId}</td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{record.mealCount}</td>
                        <td className="px-gutter-md py-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full ${APPROVAL_STATE_CLASSES.approved} font-label text-label-sm`}>
                            {APPROVAL_STATE_LABELS.approved}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span className="font-label text-label-sm text-success">✓ Counted as verified impact</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </PageLayout>
  );
}

export default FieldEntryPage;
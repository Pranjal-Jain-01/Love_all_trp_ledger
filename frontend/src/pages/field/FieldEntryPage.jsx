import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';
import { routes } from '../../routes';
import { useApi } from '../../hooks/useApi';
import { StaggeredList, ScaleIn } from '../../components/animations';

// Field Entry Page - Meal Distribution Record Entry & Supervisor Approval
//
// Flow:
// 1. Field worker scans a QR code or enters a job ID
// 2. Records time, location, meal count, and photo
// 3. Submits the record (created as 'pending' - not yet verified)
// 4. Supervisor reviews pending records and approves or rejects
// 5. Only 'approved' records count as verified impact
//
// Data is loaded from the backend:
//   GET /api/prototype-ledger/meal-records          -> available job IDs / QR codes (entry view)
//   GET /api/prototype-ledger/meal-records?approvalState=pending  -> pending records (supervisor view)
//   GET /api/prototype-ledger/meal-records/verified-impact        -> verified impact (supervisor view)
//   POST /api/prototype-ledger/meal-records         -> submit a new record (always created as 'pending')
//   PATCH /api/prototype-ledger/meal-records/:id/approve | /reject  -> supervisor actions
//
// Server-side enforcement:
// - POST /api/prototype-ledger/meal-records always creates records as 'pending'
// - GET /api/prototype-ledger/meal-records/verified-impact returns only 'approved' records
// - PATCH /approve and /reject require supervisor role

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
  const { user, loading: authLoading, isAuthenticated, selectedRole, setSelectedRole, USER_ROLES } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState('entry'); // 'entry' | 'supervisor' | 'success'
  const [formData, setFormData] = useState({
    jobId: '',
    qrCode: '',
    time: '',
    location: '',
    mealCount: '',
    photoFile: null,
    notes: '',
  });
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [evidenceUploading, setEvidenceUploading] = useState(false);
  const [evidenceError, setEvidenceError] = useState('');
  const [roleSwitchOpen, setRoleSwitchOpen] = useState(false);

  // Ensure authenticated
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate(routes.auth.login);
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Backend data: available job IDs / QR codes from meal records (entry view).
  const {
    data: jobsData,
    loading: jobsLoading,
    error: jobsError,
    refetch: refetchJobs,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records'), []);

  const availableJobs = (jobsData?.records ?? []).map((record) => ({
    jobId: record.jobId,
    qrCode: record.qrCode,
    location: record.location,
    mealCount: record.mealCount,
    time: record.time,
  }));

  // Supervisor view: pending records + verified impact from the backend.
  const {
    data: pendingData,
    loading: pendingLoading,
    error: pendingError,
    execute: executePending,
    refetch: refetchPending,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records?approvalState=pending'), [], {
    immediate: view === 'supervisor',
  });
  const {
    data: verifiedData,
    loading: verifiedLoading,
    error: verifiedError,
    execute: executeVerified,
    refetch: refetchVerified,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records/verified-impact'), [], {
    immediate: view === 'supervisor',
  });

  useEffect(() => {
    if (view === 'supervisor') {
      executePending();
      executeVerified();
    }
  }, [view, executePending, executeVerified]);

  const refetchSupervisor = useCallback(() => {
    refetchPending();
    refetchVerified();
  }, [refetchPending, refetchVerified]);

  const supervisorLoading = pendingLoading || verifiedLoading;
  const supervisorError = pendingError || verifiedError;
  const pendingRecords = pendingData?.records ?? [];
  const verifiedRecords = verifiedData?.records ?? [];
  const verifiedCount = verifiedData?.count ?? verifiedRecords.length;
  const totalMealsVerified = verifiedData?.totalMealsVerified ?? 0;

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

  const handleScanInputChange = (e) => {
    setScanInput(e.target.value);
  };

  const handleScanLookup = () => {
    const input = scanInput.trim().toUpperCase();
    if (!input) {
      setScanResult({ error: 'Please enter a QR code or Job ID' });
      return;
    }

    const match = availableJobs.find(
      (j) => j.jobId?.toUpperCase() === input || j.qrCode?.toUpperCase() === input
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
      setScanResult({ error: `No record found for "${input}".` });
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
      setFormData(prev => ({ ...prev, photoFile: file }));
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitMessage('');
    setSubmitError('');
    setEvidenceError('');

    try {
      // Step 1: Create the meal record (pending, no photo yet).
      const recordId = `MEAL-FIELD-${Date.now()}`;
      const response = await apiClient.post('/prototype-ledger/meal-records', {
        recordId,
        jobId: formData.jobId,
        qrCode: formData.qrCode,
        time: formData.time,
        location: formData.location,
        mealCount: formData.mealCount,
        photoAsset: null,
        notes: formData.notes || 'Recorded via field entry',
      });

      // Step 2: Upload photo evidence to ImageKit (non-fatal — record stays saved).
      if (formData.photoFile) {
        setEvidenceUploading(true);
        try {
          await apiClient.upload(
            `/prototype-ledger/meal-records/${recordId}/evidence`,
            formData.photoFile,
            { recordId }
          );
          setSubmitMessage(response.message || 'Record submitted successfully.');
        } catch (uploadErr) {
          setEvidenceError(uploadErr.message || 'Photo evidence upload failed. Record saved without photo.');
        } finally {
          setEvidenceUploading(false);
        }
      } else {
        setSubmitMessage(response.message || 'Record submitted successfully.');
      }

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
      await refetchSupervisor();
    } catch (err) {
      alert(`Failed to approve: ${err.message}`);
    }
  };

  const handleReject = async (recordId) => {
    try {
      await apiClient.patch(`/prototype-ledger/meal-records/${recordId}/reject`);
      await refetchSupervisor();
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

  // Default to entry view for field workers, supervisor view for supervisors
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      if (selectedRole === USER_ROLES.SUPERVISOR) {
        setView('supervisor');
      } else {
        setView('entry');
      }
    }
  }, [authLoading, isAuthenticated, selectedRole]);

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

  const loader = (label) => (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
      <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
        hourglass_empty
      </span>
      <p className="font-body text-body-md text-on-surface-variant">{label}</p>
    </div>
  );

  const roleSwitchBanner = (
    <section
      aria-label="Role switch"
      className="bg-warning-container border border-warning/40 rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
    >
      <div className="flex items-center gap-gutter-sm">
        <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">science</span>
        <div>
          <span className="font-label text-label-md text-on-warning-container font-medium">Role Switch</span>
          <p className="font-body text-body-sm text-on-warning-container/80 leading-snug">
            Switch between Field Worker and Supervisor to test the full entry → approval flow.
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
  );

  return (
    <PageLayout
      navigationItems={navigationItems}
      activeRoute="/field-entry"
      organisation={{ name: worker.organisation }}
      sidebarTitle="Field Operations"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: worker.name, role: (selectedRole || USER_ROLES.FIELD_WORKER), initials: worker.initials }}
      showSearch={false}
      profileMenuItems={[
        { href: '/', label: 'Sign Out' },
      ]}
    >
      {authLoading ? (
        loader('Loading Field Entry…')
      ) : view === 'supervisor' ? (
        supervisorLoading ? (
          loader('Loading Supervisor Review…')
        ) : supervisorError ? (
          <DataError onRetry={refetchSupervisor} />
        ) : (
          <>
            {roleSwitchBanner}

            {/* Supervisor View */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full ${roleBadge[USER_ROLES.SUPERVISOR].color} font-label text-label-sm`}>
                    {roleBadge[USER_ROLES.SUPERVISOR].label}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
                </div>
                <h1 className="font-headline text-headline-lg text-umber">Supervisor Review</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Review pending meal distribution records. Approve or reject each record.
                  Only <strong className="text-success">approved</strong> records count as verified impact.
                </p>
              </div>
            </div>

            {/* Verified Impact Summary */}
            <section aria-label="Verified impact summary" className="mb-gutter-lg">
              <StaggeredList stagger={70} className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Pending Records</span>
                <p className={`font-headline text-headline-lg ${'text-warning'} tabular-nums mt-gutter-xs`}>{pendingRecords.length}</p>
                <span className="font-body text-body-sm text-on-surface-variant">Awaiting your review</span>
              </article>
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Approved (Verified Impact)</span>
                <p className={`font-headline text-headline-lg text-success tabular-nums mt-gutter-xs`}>{verifiedCount}</p>
                <span className="font-body text-body-sm text-on-surface-variant">{totalMealsVerified} meals verified</span>
              </article>
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
                <span className="font-label text-label-md text-on-surface-variant">Rejected</span>
                <p className={`font-headline text-headline-lg text-error tabular-nums mt-gutter-xs`}>
                  {pendingRecords.filter((r) => r.approvalState === 'rejected').length}
                </p>
                <span className="font-body text-body-sm text-on-surface-variant">Not counted as impact</span>
              </article>
              </StaggeredList>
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
                        <tr key={i} className="animate-slide-up hover:bg-surface-container-low/50" style={{ animationDelay: `${i * 50}ms` }}>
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
                  {verifiedCount} record(s) · {totalMealsVerified} meals
                </span>
              </div>

              {verifiedCount === 0 ? (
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
                      {verifiedRecords.map((record, i) => (
                        <tr key={i} className="animate-slide-up hover:bg-surface-container-low/50" style={{ animationDelay: `${i * 50}ms` }}>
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
        )
      ) : (
        jobsLoading ? (
          loader('Loading Job Records…')
        ) : jobsError ? (
          <DataError onRetry={refetchJobs} />
        ) : (
          <>
            {roleSwitchBanner}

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
                    </div>
                    <h1 className="font-headline text-headline-lg text-umber">Meal Distribution Entry</h1>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Scan a QR code or enter a Job ID, then record time, location, meal count and photo.
                      Records are created as <strong className="text-warning">pending</strong> and require supervisor approval.
                    </p>
                  </div>
                </div>

                {/* Submit Feedback */}
                {submitMessage && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-submitted" role="status" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
                      <p className="font-body text-body-sm">{submitMessage}</p>
                    </div>
                  </ScaleIn>
                )}
                {submitError && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-error" role="alert" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">error</span>
                      <p className="font-body text-body-sm">{submitError}</p>
                    </div>
                  </ScaleIn>
                )}
                {evidenceError && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="entry-evidence-error" role="alert" className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container mb-gutter-md">
                      <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">error</span>
                      <p className="font-body text-body-sm">{evidenceError}</p>
                    </div>
                  </ScaleIn>
                )}

                {view === 'entry' && !submitMessage && (
                  <>
                    {/* Step 1: QR / Job ID Scan */}
                    <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
                      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                        <h2 className="font-title text-title-lg text-umber">Step 1: Scan QR Code or Enter Job ID</h2>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-gutter-md">
                        <div className="flex-1">
                          <label className="flex flex-col gap-gutter-xs">
                            <span className="font-label text-label-lg text-on-surface">QR Code or Job ID</span>
                            <input
                              type="text"
                              value={scanInput}
                              onChange={handleScanInputChange}
                              placeholder="e.g. JOB-2026-MEAL-001 or QR-MEAL-2026-001"
                              className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={handleScanLookup}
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
                      </div>

                      <ScaleIn duration={400} delay={50}>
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
                              placeholder="e.g. Community Kitchen North"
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
                            {photoPreview && (
                              <img
                                src={photoPreview}
                                alt="Photo preview"
                                className="mt-gutter-xs h-20 w-20 rounded-md object-cover border border-outline-variant"
                              />
                            )}
                          </label>
                          <label className="flex flex-col gap-gutter-xs md:col-span-2">
                            <span className="font-label text-label-lg text-on-surface">Notes</span>
                            <textarea
                              name="notes"
                              rows={2}
                              placeholder="Optional field notes"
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
                    </ScaleIn>
                  </section>
                  </>
                )}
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
          )
        )}
    </PageLayout>
  );
}

export default FieldEntryPage;

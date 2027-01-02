import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../../services/api';
import { StaggeredList } from '../../components/animations';
import { PageLayout } from '../../components/layout/PageLayout';
import { TableSkeleton } from '@/components/skeletons';
import { routes } from '../../routes';

// Supervisor Verification Queue
// Connected to GET /api/prototype-ledger/meal-records?approvalState=pending
// (SUPERVISOR-allowed) and PATCH /api/prototype-ledger/meal-records/:recordId/approve.
//
// Loads the supervisor's organisation's pending meal records and lets the
// supervisor verify (approve) each one. Falls back gracefully when the
// backend is unreachable.
//
// "Inspect" opens the standalone Activity Inspection & Sign-Off page
// (frontend/public/supervisor-review/SupervisorReview.html) for the record.

const STATUS_LABEL = {
  pending: 'Pending Review',
  approved: 'Verified',
  rejected: 'Revision Requested',
};

const STATUS_COLOR = {
  pending: 'bg-warning-container text-on-warning-container border border-warning/40',
  approved: 'bg-success-container text-on-success-container border border-success/40',
  rejected: 'bg-error-container text-on-error-container border border-error/40',
};

function RecordCard({ record, index, verifying, onVerify }) {
  const recordId = record.recordId || record.record_id || '—';
  const isVerifying = verifying.has(recordId);
  const hasPhoto = Boolean(record.photoAsset);
  const [inspecting, setInspecting] = useState(false);
  // Backend returns jobId/location/mealCount/photoAsset in camelCase.
  // Worker attribution comes from meal_record_authorizations (submitted_by_id);
  // the serializer omits personal details, so we fall back to a generic label.
  const workerName = record.workerName || record.submittedByName || 'Field Worker';
  const workerId = record.workerId || record.submittedById || record.field_worker_id;
  const programme = record.programme || record.jobId || record.job_id || '—';
  const location = record.location || '—';
  const meals = record.mealCount ?? record.meal_count ?? '—';
  const approvalState = record.approvalState || 'pending';

  const handleInspect = () => {
    // Open an in-page review drawer using the existing record data instead of
    // navigating to a standalone HTML file (no such route is registered).
    setInspecting(true);
  };

  return (
    <>
    <article
      className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg hover:bg-surface-container-low/50 hover:border-primary/40 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
      style={{ animationDelay: `${index * 40}ms`, animation: 'slideUp 0.4s ease-out forwards', opacity: '0' }}
    >
      <div className="flex flex-col gap-gutter-xs md:flex-row md:items-center md:gap-gutter-lg w-full min-w-0">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-mono-sm text-umber font-medium tabular-nums">{recordId}</span>
          <p className="font-body text-body-sm text-umber font-medium">{workerName}</p>
          {workerId && (
            <p className="font-mono text-mono-sm text-on-surface-variant">{workerId}</p>
          )}
        </div>
        <div className="hidden md:block w-px bg-outline-variant mx-gutter-md my-1" aria-hidden="true" />
        <div className="flex flex-col gap-1 min-w-0">
          <p className="font-body text-body-sm text-on-surface-variant">{programme}</p>
          <p className="font-mono text-mono-sm text-on-surface-variant/70">{location}</p>
        </div>
        <div className="hidden md:block w-px bg-outline-variant mx-gutter-md my-1" aria-hidden="true" />
        <div className="flex flex-col gap-gutter-xs text-right min-w-0">
          <p className="font-mono text-mono-sm text-umber tabular-nums">{meals}</p>
          <p className="font-body text-body-sm text-on-surface-variant">Meals</p>
        </div>
      </div>

      <div className="border-t border-outline-variant mt-gutter-md pt-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm w-full">
        <div className="flex items-center gap-gutter-xs">
          {hasPhoto ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm border border-success/40">
              <span className="material-symbols-outlined text-[13px] text-success" aria-hidden="true">photo</span>
              <span>Photo on file</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm border border-warning/40">
              <span className="material-symbols-outlined text-[13px] text-warning" aria-hidden="true">image_not_supported</span>
              <span>No photo</span>
            </span>
          )}
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${STATUS_COLOR[approvalState] || STATUS_COLOR.pending}`}
        >
          <span className="material-symbols-outlined text-[13px] text-on-warning-container" aria-hidden="true">pending_actions</span>
          <span>{STATUS_LABEL[approvalState] || STATUS_LABEL.pending}</span>
        </span>

        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => onVerify(recordId)}
            disabled={isVerifying}
            className={`inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-md font-label text-label-sm transition-colors shadow-sm ${
              isVerifying
                ? 'bg-outline-variant text-on-surface-variant/60 cursor-not-allowed'
                : 'bg-primary text-on-primary hover:bg-primary-hover'
            }`}
          >
            {isVerifying ? 'Verifying…' : 'Verify'}
          </button>
          <button
            type="button"
            onClick={handleInspect}
            disabled={isVerifying}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-md border border-outline-variant font-label text-label-sm text-on-surface-variant hover:bg-surface-container-low transition-colors"
          >
            <span className="material-symbols-outlined text-[14px]">open_in_new</span>
            <span>Inspect</span>
          </button>
        </div>
      </div>
    </article>

    {/* In-page record inspection drawer (replaces standalone SupervisorReview.html) */}
    {inspecting && (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setInspecting(false)}>
        <div className="bg-surface rounded-xl max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-headline text-headline-sm text-umber">Record Inspection</h3>
            <button className="btn btn-ghost" onClick={() => setInspecting(false)}>✕</button>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-on-surface-variant">Record ID</p>
                <p className="font-mono text-mono-sm text-umber">{recordId}</p>
              </div>
              <div>
                <p className="text-on-surface-variant">Worker</p>
                <p className="font-medium text-umber">{workerName}</p>
              </div>
              <div>
                <p className="text-on-surface-variant">Programme</p>
                <p className="font-medium text-umber">{programme}</p>
              </div>
              <div>
                <p className="text-on-surface-variant">Location</p>
                <p className="font-medium text-umber">{location}</p>
              </div>
              <div>
                <p className="text-on-surface-variant">Meals</p>
                <p className="font-mono text-mono-sm text-umber tabular-nums">{meals}</p>
              </div>
              <div>
                <p className="text-on-surface-variant">Photo on file</p>
                <p className="font-medium text-umber">{hasPhoto ? 'Yes' : 'No'}</p>
              </div>
            </div>
            <div>
              <p className="text-on-surface-variant text-sm">Approval State</p>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${approvalState === 'approved' ? 'bg-success-container text-on-success-container' : approvalState === 'rejected' ? 'bg-error-container text-on-error-container' : 'bg-warning-container text-on-warning-container'}`}>
                {approvalState.replace('_', ' ')}
              </span>
            </div>
            <div className="pt-4 border-t border-border flex gap-2 justify-end">
              <button className="btn btn-secondary" onClick={() => setInspecting(false)}>Close</button>
            </div>
          </div>
        </div>
      </div>
    )}
  </>
  );
}

export function SupervisorVerificationQueue() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [verifying, setVerifying] = useState(new Set());

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get('/prototype-ledger/meal-records', {
        approvalState: 'pending',
      });
      const records = Array.isArray(data.records) ? data.records : [];
      setRecords(records);
    } catch (err) {
      const status = err.status ? ` (HTTP ${err.status})` : '';
      setError(`Failed to load verification queue${status}: ${err.message}`);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords, refreshKey]);

  const handleVerify = async (recordId) => {
    setVerifying((prev) => new Set([...prev, recordId]));
    setError(null);
    try {
      await apiClient.patch(
        `/prototype-ledger/meal-records/${recordId}/approve`
      );
      setRefreshKey((k) => k + 1); // reload queue so the approved record drops out
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setVerifying((prev) => {
        const next = new Set(prev);
        next.delete(recordId);
        return next;
      });
    }
  };

  const pendingCount = records.length;
  const withEvidence = records.filter((r) => r.photoAsset).length;
  const withoutEvidence = pendingCount - withEvidence;

  return (
    <PageLayout
      navigationItems={[
        { path: routes.supervisor.queue, label: 'Verification Queue', icon: 'pending_actions' },
        { path: '/admin-dashboard', label: 'Admin Dashboard', icon: 'dashboard' },
        { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
        { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
        { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
        { path: '/admin-settings', label: 'Settings', icon: 'settings' },
      ]}
      activeRoute={routes.supervisor.queue}
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Supervisor Workspace"
      sidebarLogo="verified_user"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={[
        { label: 'Supervisor', href: routes.supervisor.queue },
        { label: 'Verification Queue' },
      ]}
      user={{ name: 'Meera Joshi', role: 'Supervisor', initials: 'MJ' }}
      showSearch={false}
      profileMenuItems={[
        { href: '/admin-org-profile', label: 'Organisation Profile' },
        { href: '/admin-settings', label: 'Platform Settings' },
        { href: '/', label: 'Sign Out' },
      ]}
    >
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Supervisor Verification Queue</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Review submitted field worker activities, inspect supporting evidence, and record verification sign-off.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm border border-warning/40">
            <span className="material-symbols-outlined text-[14px] text-on-warning-container" aria-hidden="true">pending_actions</span>
            <span>{pendingCount} pending</span>
          </span>
        </div>

        {/* Error banner */}
        {error && (
          <div className="p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5" aria-hidden="true">error</span>
            <div className="flex-1">
              <p className="font-body text-body-sm">{error}</p>
              <button
                type="button"
                onClick={fetchRecords}
                className="mt-gutter-sm inline-flex items-center gap-1 text-primary font-label text-label-sm underline hover:text-primary-hover"
              >
                <span className="material-symbols-outlined text-[14px]">refresh</span>
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Summary metrics (real counts from the backend) */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <StaggeredList stagger={70} className="contents">
            <article
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1"
            >
              <span className="font-label text-label-md text-on-surface-variant">Pending Verification</span>
              <p className={`font-headline text-headline-md text-warning tabular-nums`}>{pendingCount}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Awaiting supervisor sign-off</span>
            </article>
            <article
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1"
            >
              <span className="font-label text-label-md text-on-surface-variant">With Photo Evidence</span>
              <p className={`font-headline text-headline-md text-success tabular-nums`}>{withEvidence}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Ready to verify</span>
            </article>
            <article
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1"
            >
              <span className="font-label text-label-md text-on-surface-variant">Awaiting Evidence</span>
              <p className={`font-headline text-headline-md text-error tabular-nums`}>{withoutEvidence}</p>
              <span className="font-body text-body-sm text-on-surface-variant">Cannot verify without photo</span>
            </article>
          </StaggeredList>
        </section>

        {/* Loading / empty / queue list */}
        {loading ? (
          <TableSkeleton rowCount={4} />
        ) : records.length === 0 ? (
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm p-gutter-lg">
            <div className="flex flex-col items-center justify-center text-center py-gutter-lg">
              <span className="material-symbols-outlined text-[48px] text-outline-variant mb-gutter-md" aria-hidden="true">verified</span>
              <h2 className="font-headline text-headline-md text-umber mb-gutter-sm">No pending verifications</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                All meal records for your organisation are up to date.
              </p>
            </div>
          </section>
        ) : (
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <div className="border-b border-outline-variant bg-surface-container-low p-gutter-md">
              <h2 className="font-title text-title-md text-umber">Pending Activities</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {records.length} record(s) awaiting your sign-off.
              </p>
            </div>
            <div className="divide-y divide-outline-variant">
              <StaggeredList stagger={50} className="contents">
                {records.map((record, i) => (
                  <RecordCard
                    key={record.record_id}
                    index={i}
                    record={record}
                    verifying={verifying}
                    onVerify={handleVerify}
                  />
                ))}
              </StaggeredList>
            </div>
          </section>
        )}

        <div className="mt-gutter-md p-gutter-md rounded-md bg-surface-container-low border border-outline-variant/50">
          <p className="font-body text-body-sm text-on-surface-variant/70">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant/50" aria-hidden="true">info</span>{' '}
            Live data from{' '}
            <code className="font-mono text-mono-sm text-umber">GET /api/prototype-ledger/meal-records?approvalState=pending</code>{' '}
            (supervisor scope: your organisation's records). Verification uses{' '}
            <code className="font-mono text-mono-sm text-umber">PATCH /api/prototype-ledger/meal-records/:recordId/approve</code>.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}

export default SupervisorVerificationQueue;

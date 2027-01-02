import { useState, useMemo } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList } from '../../components/animations';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';
import { formatDate } from '../../utils/helpers';
import { ActivityListSkeleton } from '@/components/skeletons';

// Verifier navigation items
const verifierNavigationItems = [
  { path: '/verifier-dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/verifier-centre', label: 'Evidence Queue', icon: 'fact_check' },
  { path: '/verifier-decisions', label: 'Decisions Log', icon: 'history' },
  { path: '/admin-documents', label: 'Documents', icon: 'description' },
  { path: '/field-submissions', label: 'Activities', icon: 'assignment' },
  { path: '/verifier-audit', label: 'Compliance', icon: 'verified_user' },
];

// Breadcrumbs
const breadcrumbs = [
  { label: 'Verifier', href: '/verifier-dashboard' },
  { label: 'Verification Centre' },
];

// Map a backend attestation to the evidence queue UI shape
const mapQueueItem = (a) => {
  const decision = a.decision || 'PENDING';
  return {
    id: a.id,
    type: 'Activity Submission',
    title: a.activity?.activityKind || 'Untitled submission',
    submittedBy: a.reviewer?.username || 'Unknown',
    organisation: a.activity?.programmeId || 'N/A',
    date: a.createdAt || '',
    document: '—',
    status: decision === 'VERIFIED' ? 'Approved' : decision === 'REJECTED' ? 'Rejected' : 'Pending Review',
    statusClass:
      decision === 'VERIFIED'
        ? 'bg-success-container text-on-success-container'
        : decision === 'REJECTED'
        ? 'bg-error-container text-on-error-container'
        : 'bg-warning-container text-on-warning-container',
  };
};

// Map a decided backend attestation to the decisions log UI shape
const mapDecision = (a) => ({
  id: a.id,
  entityType: 'Activity Submission',
  reviewedBy: a.reviewer?.username || 'Unknown',
  decision: a.decision === 'VERIFIED' ? 'Approved' : 'Rejected',
  decisionClass: a.decision === 'VERIFIED' ? 'bg-success-container text-on-success-container' : 'bg-error-container text-on-error-container',
  date: a.updatedAt || a.createdAt,
  comments: a.decisionReason || 'No comments',
});

export function VerifierCentrePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' or 'log'
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState('');
  const [modalComment, setModalComment] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');

  // Load the evidence queue from the backend
  const {
    data: attestationsResponse,
    loading,
    error,
    refetch,
  } = useApi(() => apiClient.get('/attestations'), []);

  const attestations = (attestationsResponse?.data) || [];
  const evidenceQueue = useMemo(() => attestations.map(mapQueueItem), [attestations]);
  const decisionsLog = useMemo(
    () => attestations.filter((a) => a.decision === 'VERIFIED' || a.decision === 'REJECTED').map(mapDecision),
    [attestations]
  );

  const userName = user?.name || 'Dr. Kavita Rao';
  const userInitials = user?.avatar || 'KR';
  const userRole = user?.roleLabel || 'Independent Verifier';

  const pendingCount = evidenceQueue.filter((i) => i.status === 'Pending Review').length;
  const approvedCount = decisionsLog.filter((d) => d.decision === 'Approved').length;
  const rejectedCount = decisionsLog.filter((d) => d.decision === 'Rejected').length;

  const handleReviewClick = (item) => {
    setSelectedItem(item);
  };

  const handleActionClick = (action) => {
    setModalAction(action);
    document.getElementById('rev-modal-title').textContent = action;
    const commentLabel = document.getElementById('rev-comment-label');
    if (commentLabel) {
      commentLabel.textContent = action === 'Approve' ? 'Optional Review Comments' : 'Mandatory Reason / Missing Information';
    }
    setModalComment('');
    const commentError = document.getElementById('rev-comment-error');
    if (commentError) commentError.hidden = true;
    setShowModal(true);
  };

  const handleConfirmDecision = () => {
    if (modalAction !== 'Approve' && !modalComment.trim()) {
      const commentError = document.getElementById('rev-comment-error');
      if (commentError) commentError.hidden = false;
      return;
    }
    setShowModal(false);
    setFeedbackText(`${modalAction} recorded for ${selectedItem?.type} · ${selectedItem?.id}.`);
    setShowFeedback(true);
  };

  const handleDismissFeedback = () => {
    setShowFeedback(false);
  };

  return (
    <PageLayout
      navigationItems={verifierNavigationItems}
      activeRoute="/verifier-centre"
      organisation={{ name: 'Atria Independent Panel' }}
      sidebarTitle="Verifier Workspace"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: userName, role: userRole, initials: userInitials }}
      showSearch={false}
    >
      <div className="flex flex-col gap-gutter-lg">
        {error ? (
          <DataError onRetry={refetch} />
        ) : loading ? (
          <ActivityListSkeleton itemCount={4} />
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-lg text-umber">Verification Centre</h1>
                <p className="font-body text-body-md text-on-surface-variant">
                  Review submitted evidence, validate records and maintain accountability.
                </p>
              </div>
            </div>

            {/* Summary Cards */}
            <StaggeredList stagger={70} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
              <section aria-label="Verification metrics">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Pending Reviews</span>
                  <span className="material-symbols-outlined text-[20px] text-warning" aria-hidden="true">hourglass_top</span>
                </div>
                <p className="font-headline text-headline-md text-umber tabular-nums">{pendingCount}</p>
                <p className="font-body text-body-sm text-on-surface-variant">Awaiting verifier decision</p>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Approved Today</span>
                  <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
                </div>
                <p className="font-headline text-headline-md text-umber tabular-nums">{approvedCount}</p>
                <p className="font-body text-body-sm text-on-surface-variant">Signed off &amp; published</p>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Rejected Records</span>
                  <span className="material-symbols-outlined text-[20px] text-error" aria-hidden="true">cancel</span>
                </div>
                <p className="font-headline text-headline-md text-umber tabular-nums">{rejectedCount}</p>
                <p className="font-body text-body-sm text-on-surface-variant">Returned for correction</p>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs h-full">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">Request More Information</span>
                  <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">help_outline</span>
                </div>
                <p className="font-headline text-headline-md text-umber tabular-nums">0</p>
                <p className="font-body text-body-sm text-on-surface-variant">Clarification requested</p>
              </article>
              </section>
            </StaggeredList>

            {/* Decision Feedback Banner */}
            <div id="decision-feedback" hidden className="bg-success-container border border-success/30 text-on-success-container rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">verified</span>
                <span id="decision-feedback-text" className="font-label text-label-md">{feedbackText}</span>
              </div>
              <button type="button" onClick={handleDismissFeedback} className="font-label text-label-sm underline cursor-pointer">Dismiss</button>
            </div>

            {/* Tabs */}
            <div className="border-b border-outline-variant flex items-center gap-gutter-md">
              <button
                id="tab-queue"
                type="button"
                className={`pb-3 font-label text-label-lg cursor-pointer ${activeTab === 'queue' ? 'border-b-2 border-primary text-umber' : 'border-b-2 border-transparent text-on-surface-variant'}`}
                onClick={() => setActiveTab('queue')}
              >
                Evidence Queue ({evidenceQueue.length})
              </button>
              <button
                id="tab-log"
                type="button"
                className={`pb-3 font-label text-label-lg cursor-pointer ${activeTab === 'log' ? 'border-b-2 border-primary text-umber' : 'border-b-2 border-transparent text-on-surface-variant'}`}
                onClick={() => setActiveTab('log')}
              >
                Decisions Log
              </button>
            </div>

            {/* TAB 1: Evidence Queue + Right-Side Review Details Panel */}
            <div id="panel-queue" hidden={activeTab !== 'queue'} className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
              <div className="xl:col-span-7 flex flex-col gap-gutter-md min-w-0">
                {/* Filters */}
                <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <select aria-label="Filter by Entity Type" className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                    <option value>All Entity Types</option>
                    <option>Activity Submission</option>
                    <option>Document Upload</option>
                    <option>Expense Claim</option>
                  </select>
                  <input type="date" aria-label="Filter by Submission Date" className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
                  <select aria-label="Filter by Organisation" className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                    <option value>All Organisations</option>
                    <option>Sahyadri Rural Trust</option>
                    <option>Deccan Ecology Collective</option>
                  </select>
                  <select aria-label="Filter by Status" className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                    <option value>All Statuses</option>
                    <option>Pending Review</option>
                    <option>More Info Requested</option>
                  </select>
                </div>

                {/* Queue Table (Desktop / Tablet) */}
                <div className="hidden md:block bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity</th>
                        <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Submitted By</th>
                        <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                        <th scope="col" className="px-3.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {evidenceQueue.map((item, index) => (
                        <tr
                          key={index}
                          className="animate-slide-up queue-row hover:bg-surface-container-low/50 cursor-pointer"
                          style={{ animationDelay: `${index * 50}ms` }}
                          onClick={() => handleReviewClick(item)}
                        >
                          <td className="px-3.5 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-title text-title-md text-umber">{item.type}</span>
                              <span className="font-mono text-mono-sm text-on-surface-variant">{item.id}</span>
                            </div>
                          </td>
                          <td className="px-3.5 py-3.5">
                            <div className="flex flex-col">
                              <span className="font-body text-body-sm text-umber">{item.submittedBy.split(' (')[0]}</span>
                              <span className="font-body text-body-sm text-on-surface-variant">{item.organisation}</span>
                            </div>
                          </td>
                          <td className="px-3.5 py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">{formatDate(item.date)}</td>
                          <td className="px-3.5 py-3.5 whitespace-nowrap"><span className={`px-2.5 py-0.5 rounded-full ${item.statusClass} font-label text-label-sm inline-block whitespace-nowrap`}>{item.status}</span></td>
                          <td className="px-3.5 py-3.5 text-right whitespace-nowrap"><button type="button" className="font-label text-label-md text-primary-hover hover:underline cursor-pointer">Review</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Queue Cards (Mobile) */}
                <div className="md:hidden flex flex-col gap-gutter-sm">
                  {evidenceQueue.map((item, index) => (
                    <article
                      key={index}
                      className="queue-row bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-2 cursor-pointer"
                      onClick={() => handleReviewClick(item)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-on-surface-variant">{item.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full ${item.statusClass} font-label text-label-sm`}>{item.status}</span>
                      </div>
                      <p className="font-title text-title-md text-umber">{item.type}</p>
                      <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                        <span>{item.submittedBy.split(' (')[0]} · {item.organisation}</span>
                        <span className="font-mono text-mono-sm">{formatDate(item.date)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Right-Side Review Details Panel (5 cols) */}
              <aside aria-label="Review details panel" className="xl:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <div className="flex flex-col min-w-0">
                    <span id="rev-type" className="font-mono text-mono-sm text-primary-hover uppercase">
                      {selectedItem ? `${selectedItem.type} · ${selectedItem.id}` : 'Select an item to review'}
                    </span>
                    <h2 id="rev-title" className="font-headline text-headline-md text-umber">
                      {selectedItem ? selectedItem.title : 'No item selected'}
                    </h2>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${selectedItem ? 'bg-warning-container text-on-warning-container' : 'bg-surface-container text-on-surface-variant'}`}>
                    {selectedItem ? selectedItem.status : '—'}
                  </span>
                </div>

                {selectedItem && (
                  <>
                    <dl className="flex flex-col gap-2 text-body-sm">
                      <div className="flex justify-between py-1 border-b border-outline-variant/60">
                        <dt className="font-label text-label-sm text-on-surface-variant">Submitter</dt>
                        <dd id="rev-by" className="text-umber font-medium">{selectedItem.submittedBy}</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-outline-variant/60">
                        <dt className="font-label text-label-sm text-on-surface-variant">Organisation</dt>
                        <dd id="rev-org" className="text-umber">{selectedItem.organisation}</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-outline-variant/60">
                        <dt className="font-label text-label-sm text-on-surface-variant">Programme</dt>
                        <dd id="rev-prog" className="text-umber">{selectedItem.organisation}</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-outline-variant/60">
                        <dt className="font-label text-label-sm text-on-surface-variant">Timestamp</dt>
                        <dd id="rev-date" className="font-mono text-mono-sm text-umber">{formatDate(selectedItem.date)}</dd>
                      </div>
                    </dl>

                    {/* Evidence Preview */}
                    <div className="bg-surface-container-low border border-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span className="material-symbols-outlined text-[24px] text-primary shrink-0" aria-hidden="true">description</span>
                        <div className="flex flex-col min-w-0">
                          <span id="rev-doc" className="font-label text-label-md text-umber truncate">{selectedItem.document}</span>
                          <span className="font-body text-body-sm text-on-surface-variant">Supervisor signed: Meera Joshi</span>
                        </div>
                      </div>
                      <span className="font-label text-label-sm text-primary-hover shrink-0">Attached</span>
                    </div>

                    {/* Previous Review History */}
                    <div className="text-body-sm bg-surface border border-outline-variant rounded p-gutter-sm">
                      <p className="font-label text-label-sm text-on-surface-variant uppercase">Review History</p>
                      <p className="text-umber pt-1">{formatDate(selectedItem.date)} · Supervisor Meera Joshi reviewed submission.</p>
                    </div>

                    {/* Review Actions */}
                    <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
                      <button
                        type="button"
                        data-action="Approve"
                        className="rev-action-btn w-full py-2.5 rounded-md bg-success text-on-success font-label text-label-md hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
                        onClick={() => handleActionClick('Approve')}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">check_circle</span>
                        <span>Approve Evidence</span>
                      </button>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                        <button
                          type="button"
                          data-action="Request More Information"
                          className="rev-action-btn py-2 rounded-md bg-warning-container text-on-warning-container border border-warning/30 font-label text-label-sm hover:opacity-95 cursor-pointer"
                          onClick={() => handleActionClick('Request More Information')}
                        >
                          Request More Info
                        </button>
                        <button
                          type="button"
                          data-action="Reject"
                          className="rev-action-btn py-2 rounded-md border border-error/40 bg-surface-container-lowest text-error font-label text-label-sm hover:bg-error-container/40 cursor-pointer"
                          onClick={() => handleActionClick('Reject')}
                        >
                          Reject Record
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {!selectedItem && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50" aria-hidden="true">fact_check</span>
                    <p className="font-body text-body-md text-on-surface-variant mt-4">Select an item from the queue to review details</p>
                  </div>
                )}
              </aside>
            </div>

            {/* TAB 2: Decisions Log */}
            <section id="panel-log" hidden={activeTab !== 'log'} aria-label="Decisions log" className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record ID</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity Type</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Reviewed By</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Decision</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Comments</th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {decisionsLog.map((item, index) => (
                      <tr key={index} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">{item.id}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-umber">{item.entityType}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-umber">{item.reviewedBy}</td>
                        <td className="px-gutter-md py-3.5"><span className={`px-2.5 py-0.5 rounded-full ${item.decisionClass} font-label text-label-sm`}>{item.decision}</span></td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums">{formatDate(item.date)}</td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{item.comments}</td>
                        <td className="px-gutter-md py-3.5 text-right font-label text-label-md text-primary-hover">View Details</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      {/* Review Action Confirmation Modal */}
      <div id="rev-modal" hidden={!showModal} className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-umber/60">
        <div role="dialog" aria-modal="true" aria-labelledby="rev-modal-title" className="bg-surface-container-lowest border border-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
          <h3 id="rev-modal-title" className="font-headline text-headline-md text-umber">Confirm Decision</h3>
          <label className="flex flex-col gap-1">
            <span id="rev-comment-label" className="font-label text-label-md text-umber">Review Comments</span>
            <textarea
              id="rev-comment-input"
              rows="3"
              placeholder="Add verification notes or required corrections..."
              value={modalComment}
              onChange={(e) => setModalComment(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-surface border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            <span id="rev-comment-error" hidden className="font-body text-body-sm text-error">A reason is required for this decision.</span>
          </label>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <button id="rev-cancel" type="button" onClick={() => setShowModal(false)} className="px-gutter-md py-2 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-md cursor-pointer">Cancel</button>
            <button id="rev-confirm" type="button" onClick={handleConfirmDecision} className="px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover cursor-pointer">Submit Decision</button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

export default VerifierCentrePage;

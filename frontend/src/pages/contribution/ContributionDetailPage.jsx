// Contribution Detail Page
// Mirrors backend contribution detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { contributionService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';

export function ContributionDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [contrib, setContrib] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [actionBusy, setActionBusy] = useState(false);

  const canUpdate = hasPermission('contrib:update');
  const canSubmit = hasPermission('contrib:submit');
  const canApprove = hasPermission('contrib:approve');
  const canReject = hasPermission('contrib:reject');

  useEffect(() => {
    loadContribution();
  }, [id]);

  const loadContribution = async () => {
    setLoading(true);
    try {
      const response = await contributionService.getById(id);
      setContrib(response.data || response);
      const docs = await contributionService.getDocuments(id);
      setDocuments(docs.data || docs);
      const hist = await contributionService.getHistory(id);
      setHistory(hist.data || hist);
    } catch (err) {
      console.error('Failed to load contribution:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (actionBusy) return;
    if (!window.confirm('Submit this contribution for review?')) return;
    setActionBusy(true);
    try {
      await contributionService.submit(id);
      await loadContribution();
    } catch (err) {
      alert(err.message || 'Submit failed');
    } finally {
      setActionBusy(false);
    }
  };

  const handleApprove = async () => {
    if (actionBusy) return;
    setActionBusy(true);
    try {
      await contributionService.approve(id);
      await loadContribution();
    } catch (err) {
      alert(err.message || 'Approve failed');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    if (actionBusy) return;
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    setActionBusy(true);
    try {
      await contributionService.reject(id, reason);
      await loadContribution();
    } catch (err) {
      alert(err.message || 'Reject failed');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) return <DetailPageSkeleton />;
  if (!contrib) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Contribution not found</div>
    </div>
  );

  const statusVariant = (status) => {
    switch (status) {
      case 'draft':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
      case 'submitted':
        return 'bg-info-container text-info border border-info/20';
      case 'under_review':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'approved':
        return 'bg-success/10 text-success border border-success/20';
      case 'rejected':
        return 'bg-error/10 text-error border border-error/20';
      case 'withdrawn':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.contribution.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{contrib.title}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{contrib.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {contrib.status === 'draft' && canUpdate && (
                  <Link
                    to={routes.contribution.edit(id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                    Edit
                  </Link>
                )}
                {contrib.status === 'draft' && canSubmit && (
                  <button
                    onClick={handleSubmit}
                    disabled={actionBusy}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">send</span>
                    Submit
                  </button>
                )}
                {contrib.status === 'under_review' && canApprove && (
                  <button
                    onClick={handleApprove}
                    disabled={actionBusy}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-success text-on-success font-label text-label-sm px-3 py-2 hover:bg-success/90 disabled:bg-success/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
                    Approve
                  </button>
                )}
                {contrib.status === 'under_review' && canReject && (
                  <button
                    onClick={handleReject}
                    disabled={actionBusy}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-error text-on-error font-label text-label-sm px-3 py-2 hover:bg-error/90 disabled:bg-error/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">clear</span>
                    Reject
                  </button>
                )}
              </div>
            </div>
          </div>

          <ScaleIn duration={400} delay={50}>
            <div className="p-gutter-lg">
              <div className="flex gap-gutter-md mb-gutter-lg">
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'overview' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'documents' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('documents')}
                >
                  Documents
                </button>
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'history' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('history')}
                >
                  History
                </button>
              </div>

              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md">
                      <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Amount</div>
                      <div className="font-mono text-body-lg text-umber font-semibold">{formatCurrency(contrib.amount, contrib.currency)}</div>
                    </div>
                  </div>
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md">
                      <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Status</div>
                      <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(contrib.status)}`}>
                        {contrib.status?.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md">
                      <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Programme</div>
                      <div className="font-body text-body-sm text-on-surface">{contrib.programmeName || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                    <h3 className="font-label text-label-md text-umber">Documents</h3>
                    <Link
                      to={`${routes.contribution.detail(id)}/documents`}
                      className="inline-flex items-center justify-center gap-1 rounded-md bg-primary text-on-primary font-label text-label-xs px-2 py-1 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">add</span>
                      Add Document
                    </Link>
                  </div>
                  <div className="p-gutter-lg">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant">
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Name</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Type</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Uploaded</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {documents.map(doc => (
                            <tr key={doc.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{doc.name}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{doc.fileType}</td>
                              <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(doc.createdAt)}</td>
                              <td className="p-gutter-sm text-right">
                                <button
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                  View
                                </button>
                                <button
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">file_download</span>
                                  Download
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md border-b border-outline-variant/60">
                    <h3 className="font-label text-label-md text-umber">History</h3>
                  </div>
                  <div className="p-gutter-lg">
                    <div className="space-y-gutter-md">
                      {history.map((event, index) => (
                        <div key={event.id || index} className="relative pl-gutter-lg border-l border-outline-variant/30">
                          <span className="absolute -left-[3px] top-0 w-2 h-2 rounded-full bg-primary"></span>
                          <div className="flex justify-between items-start gap-gutter-sm">
                            <div className="flex gap-gutter-sm">
                              <span className="font-label text-label-sm text-primary">{event.action}</span>
                              <span className="font-mono text-[11px] text-on-surface-variant">{formatDate(event.createdAt)}</span>
                            </div>
                          </div>
                          <p className="mt-gutter-xs font-body text-body-sm text-on-surface">By {event.user}</p>
                          {event.notes && (
                            <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{event.notes}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScaleIn>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ContributionDetailPage;

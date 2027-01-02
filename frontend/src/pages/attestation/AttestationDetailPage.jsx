// Attestation Detail Page
// Mirrors backend attestation detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';
import { attestationService } from '../../services';

export function AttestationDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [att, setAtt] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [actionBusy, setActionBusy] = useState(false);

  const canUpdate = hasPermission('attest:update');
  const canVerify = hasPermission('attest:verify');

  useEffect(() => {
    loadAttestation();
  }, [id]);

  const loadAttestation = async () => {
    setLoading(true);
    try {
      const response = await attestationService.getById(id);
      setAtt(response.data || response);
      const hist = await attestationService.getHistory(id);
      setHistory(hist.data || hist || []);
    } catch (err) {
      console.error('Failed to load attestation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setActionBusy(true);
    try {
      await attestationService.verify(id, { notes: '' });
      await loadAttestation();
    } catch (err) {
      alert(err.message || 'Verify failed');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    setActionBusy(true);
    try {
      await attestationService.reject(id, reason);
      await loadAttestation();
    } catch (err) {
      alert(err.message || 'Reject failed');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-on-surface-variant">Loading...</div>
    </div>
  );
  if (!att) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Attestation not found</div>
    </div>
  );

  const statusColors = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
    expired: 'secondary',
  };

  const statusVariant = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'verified':
        return 'bg-success/10 text-success border border-success/20';
      case 'rejected':
        return 'bg-error/10 text-error border border-error/20';
      case 'expired':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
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
                  to={routes.attestation.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{att.title}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{att.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {att.status === 'pending' && canVerify && (
                  <>
                    <button
                      onClick={handleVerify}
                      disabled={actionBusy}
                      className={`inline-flex items-center justify-center gap-2 rounded-md bg-success text-on-success font-label text-label-sm px-3 py-2 hover:bg-success/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30 ${actionBusy ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
                      {actionBusy ? 'Verifying...' : 'Verify'}
                    </button>
                    <button
                      onClick={handleReject}
                      disabled={actionBusy}
                      className={`inline-flex items-center justify-center gap-2 rounded-md bg-error text-on-error font-label text-label-sm px-3 py-2 hover:bg-error/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30 ${actionBusy ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">clear</span>
                      {actionBusy ? 'Rejecting...' : 'Reject'}
                    </button>
                  </>
                )}
                {canUpdate && att.status === 'pending' && (
                  <Link
                    to={routes.attestation.edit(id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                    Edit
                  </Link>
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
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'evidence' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('evidence')}
                >
                  Evidence
                </button>
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'history' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('history')}
                >
                  History
                </button>
              </div>

              <div className="tab-content">
                {activeTab === 'overview' && (
                  <StaggeredList stagger={70} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                        <h3 className="font-label text-label-md text-umber">Details</h3>
                        <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 text-[10px] font-label uppercase tracking-wider border ${statusVariant(att.status)}`}>
                          {att.status}
                        </span>
                      </div>
                      <div className="p-gutter-lg">
                        <dl className="space-y-gutter-sm">
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Contribution</dt>
                            <dd className="font-body text-body-sm text-on-surface">{att.contributionTitle || 'N/A'}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Attested By</dt>
                            <dd className="font-body text-body-sm text-on-surface">{att.attestedByName}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Verified By</dt>
                            <dd className="font-body text-body-sm text-on-surface">{att.verifiedByName || '—'}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Expiry Date</dt>
                            <dd className="font-body text-body-sm text-on-surface">{att.expiryDate ? formatDate(att.expiryDate) : 'No expiry'}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Created</dt>
                            <dd className="font-body text-body-sm text-on-surface">{formatDate(att.createdAt)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60">
                        <h3 className="font-label text-label-md text-umber">Description</h3>
                      </div>
                      <div className="p-gutter-lg">
                        <p className="font-body text-body-sm text-on-surface">{att.description || 'No description provided'}</p>
                      </div>
                    </div>
                  </StaggeredList>
                )}

                {activeTab === 'evidence' && (
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md border-b border-outline-variant/60">
                      <h3 className="font-label text-label-md text-umber">Evidence</h3>
                    </div>
                    <div className="p-gutter-lg overflow-x-auto">
                      <pre className="font-mono text-xs text-on-surface-variant bg-surface-container-low p-gutter-md rounded-md overflow-x-auto">{JSON.stringify(att.evidence, null, 2)}</pre>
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

export default AttestationDetailPage;

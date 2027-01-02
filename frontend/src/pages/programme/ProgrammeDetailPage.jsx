// Programme Detail Page
// Mirrors backend programme detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';
import { programmeService } from '../../services';

export function ProgrammeDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [prog, setProg] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedApp, setSelectedApp] = useState(null);
  const [error, setError] = useState('');

  const canUpdate = hasPermission('prog:update');
  const canPublish = hasPermission('prog:publish');
  const canManageApps = hasPermission('prog:manage_applications');

  useEffect(() => {
    loadProgramme();
  }, [id]);

  const loadProgramme = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await programmeService.getById(id);
      setProg(response.data || response);
      const apps = await programmeService.getApplications(id);
      setApplications(apps.data || apps || []);
    } catch (err) {
      console.error('Failed to load programme:', err);
      setError(err.message || 'Failed to load programme');
    } finally {
      setLoading(false);
    }
  };

  const [publishing, setPublishing] = useState(false);

  const handlePublish = async () => {
    if (publishing) return;
    setPublishing(true);
    try {
      await programmeService.publish(id);
      await loadProgramme();
    } catch (err) {
      alert(err.message || 'Publish failed');
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return <DetailPageSkeleton />;
  if (!prog) {
    return (
      <SlideUp duration={500} delay={60}>
        <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md">
          <CardShell>
            <div className="p-gutter-lg text-center">
              <span className="material-symbols-outlined text-[32px] text-error" aria-hidden="true">error_outline</span>
              <h1 className="font-headline text-headline-lg text-umber mt-gutter-md mb-gutter-sm">Programme not found</h1>
              <Link
                to={routes.programme.list}
                className="inline-flex items-center gap-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-sm px-4 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                Back to Programmes
              </Link>
            </div>
          </CardShell>
        </div>
      </SlideUp>
    );
  }

  const statusColors = {
    draft: 'bg-surface-container-low text-umber border border-outline-variant/60',
    published: 'bg-success/10 text-success border border-success/20',
    archived: 'bg-warning/10 text-warning border border-warning/20',
    closed: 'bg-error/10 text-error border border-error/20',
  };

  const tabVariant = (active) =>
    `py-2 px-3 rounded-md text-sm font-medium transition-colors duration-150 ${
      active
        ? 'bg-primary text-on-primary'
        : 'text-on-surface-variant hover:bg-surface-container-low/50'
    }`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.programme.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{prog.title}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{prog.shortDescription || 'No description'}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-gutter-sm">
                {prog.status === 'draft' && canUpdate && (
                  <Link
                    to={routes.programme.edit(id)}
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                    Edit
                  </Link>
                )}
                {prog.status === 'draft' && canPublish && (
                  <button
                    onClick={handlePublish}
                    disabled={publishing}
                    className={`inline-flex items-center justify-center gap-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${publishing ? 'opacity-60' : ''}`}
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">publish</span>
                    {publishing ? 'Publishing...' : 'Publish'}
                  </button>
                )}
                {canManageApps && (
                  <Link
                    to={routes.programme.applications(id)}
                    className="inline-flex items-center justify-center gap-gutter-xs rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">assignment</span>
                    Applications ({applications.length})
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex gap-gutter-sm">
                <button
                  className={`${tabVariant(activeTab === 'overview')} font-headline`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button
                  className={`${tabVariant(activeTab === 'applications')} font-body`}
                  onClick={() => setActiveTab('applications')}
                >
                  Applications
                </button>
                <button
                  className={`${tabVariant(activeTab === 'criteria')} font-body`}
                  onClick={() => setActiveTab('criteria')}
                >
                  Criteria
                </button>
              </div>

              <div className="p-gutter-lg">
                {activeTab === 'overview' && (
                  <StaggeredList stagger={70} className="grid gap-gutter-md lg:grid-cols-2">
                    <div className="rounded-md border border-outline-variant bg-surface-container-low overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                        <h3 className="font-label text-label-md text-umber">Details</h3>
                        <span className={`inline-flex items-center justify-center min-w-[64px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusColors[prog.status] || statusColors.draft}`}>
                          {prog.status}
                        </span>
                      </div>
                      <div className="p-gutter-md">
                        <dl className="divide-y divide-outline-variant/60 space-y-gutter-sm">
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Description</dt>
                            <dd className="font-body text-body-sm text-on-surface">{prog.description || 'N/A'}</dd>
                          </div>
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Total Budget</dt>
                            <dd className="font-mono text-body-sm text-umber font-semibold">{formatCurrency(prog.totalBudget, prog.currency)}</dd>
                          </div>
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Allocated Budget</dt>
                            <dd className="font-mono text-body-sm text-umber font-semibold">{formatCurrency(prog.allocatedBudget, prog.currency)}</dd>
                          </div>
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Application Period</dt>
                            <dd className="font-mono text-body-sm text-on-surface">{formatDate(prog.applicationStartDate)} - {formatDate(prog.applicationEndDate)}</dd>
                          </div>
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Programme Period</dt>
                            <dd className="font-mono text-body-sm text-on-surface">{formatDate(prog.startDate)} - {formatDate(prog.endDate)}</dd>
                          </div>
                          <div className="flex gap-gutter-sm">
                            <dt className="w-24 font-mono text-xs text-on-surface-variant">Created</dt>
                            <dd className="font-mono text-body-sm text-on-surface">{formatDate(prog.createdAt)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="rounded-md border border-outline-variant bg-surface-container-low overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60">
                        <h3 className="font-label text-label-md text-umber">Statistics</h3>
                      </div>
                      <div className="p-gutter-md grid gap-gutter-sm">
                        <div className="rounded-md border border-outline-variant/60 bg-surface-container-lowest p-gutter-sm">
                          <div className="font-mono text-headline-sm text-umber font-semibold">{applications.length}</div>
                          <div className="font-mono text-xs text-on-surface-variant">Applications</div>
                        </div>
                        <div className="rounded-md border border-outline-variant/60 bg-surface-container-lowest p-gutter-sm">
                          <div className="font-mono text-headline-sm text-umber font-semibold">{formatCurrency(prog.allocatedBudget, prog.currency)}</div>
                          <div className="font-mono text-xs text-on-surface-variant">Allocated</div>
                        </div>
                        <div className="rounded-md border border-outline-variant/60 bg-surface-container-lowest p-gutter-sm">
                          <div className="font-mono text-headline-sm text-umber font-semibold">{prog.approvedCount || 0}</div>
                          <div className="font-mono text-xs text-on-surface-variant">Approved</div>
                        </div>
                        <div className="rounded-md border border-outline-variant/60 bg-surface-container-lowest p-gutter-sm">
                          <div className="font-mono text-headline-sm text-umber font-semibold">{prog.pendingCount || 0}</div>
                          <div className="font-mono text-xs text-on-surface-variant">Pending</div>
                        </div>
                      </div>
                    </div>
                  </StaggeredList>
                )}

                {activeTab === 'applications' && (
                  <div className="rounded-md border border-outline-variant bg-surface-container-low overflow-hidden">
                    <div className="p-gutter-md border-b border-outline-variant/60">
                      <h3 className="font-label text-label-md text-umber">Applications</h3>
                    </div>
                    <div className="overflow-x-auto p-gutter-md">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant">
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Applicant</th>
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Title</th>
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount</th>
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Submitted</th>
                            <th className="p-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {applications.map((app, index) => (
                            <tr key={app.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{app.applicantName}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{app.title}</td>
                              <td className="p-gutter-sm font-mono text-body-sm text-umber text-right">{formatCurrency(app.amount, app.currency)}</td>
                              <td className="p-gutter-sm">
                                <span className="inline-flex items-center justify-center min-w-[64px] rounded-sm px-2 py-1 font-mono text-[11px] border bg-info-container text-info border border-info/20">
                                  {app.status}
                                </span>
                              </td>
                              <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(app.submittedAt)}</td>
                              <td className="p-gutter-sm text-right">
                                <button
                                  onClick={() => setSelectedApp(app)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                  Review
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'criteria' && (
                  <div className="rounded-md border border-outline-variant bg-surface-container-low overflow-hidden">
                    <div className="p-gutter-md border-b border-outline-variant/60">
                      <h3 className="font-label text-label-md text-umber">Eligibility & Evaluation Criteria</h3>
                    </div>
                    <div className="p-gutter-md grid gap-gutter-md lg:grid-cols-2">
                      <div>
                        <h4 className="font-label text-label-md text-umber mb-gutter-sm">Eligibility Criteria</h4>
                        <pre className="font-mono text-xs text-on-surface-variant overflow-x-auto rounded-sm border border-outline-variant/60 p-gutter-sm bg-surface-container-lowest">{JSON.stringify(prog.eligibilityCriteria, null, 2)}</pre>
                      </div>
                      <div>
                        <h4 className="font-label text-label-md text-umber mb-gutter-sm">Evaluation Criteria</h4>
                        <pre className="font-mono text-xs text-on-surface-variant overflow-x-auto rounded-sm border border-outline-variant/60 p-gutter-sm bg-surface-container-lowest">{JSON.stringify(prog.evaluationCriteria, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardShell>
      </div>

      {/* In-page application review drawer (no registered /applications/:id route) */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-gutter-md" onClick={() => setSelectedApp(null)}>
          <ScaleIn duration={300} delay={50}>
            <div className="bg-surface-container-lowest rounded-md border border-outline-variant shadow-lg max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                <h3 className="font-headline text-headline-sm text-umber">Application Review</h3>
                <button className="rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150" onClick={() => setSelectedApp(null)} aria-label="Close">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="p-gutter-lg space-y-gutter-md">
                <div className="grid gap-gutter-sm lg:grid-cols-2">
                  <div>
                    <p className="font-mono text-xs text-on-surface-variant">Applicant</p>
                    <p className="font-body text-body-sm text-umber font-semibold">{selectedApp.applicantName}</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-on-surface-variant">Amount</p>
                    <p className="font-body text-body-sm text-umber font-semibold">{formatCurrency(selectedApp.amount, selectedApp.currency)}</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-on-surface-variant">Status</p>
                    <p className="font-body text-body-sm text-umber font-semibold">{selectedApp.status}</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs text-on-surface-variant">Submitted</p>
                    <p className="font-body text-body-sm text-umber font-semibold">{formatDate(selectedApp.submittedAt)}</p>
                  </div>
                </div>
                <div>
                  <p className="font-mono text-xs text-on-surface-variant">Title</p>
                  <p className="font-body text-body-sm text-umber font-semibold">{selectedApp.title}</p>
                </div>
                <div className="pt-gutter-md border-t border-outline-variant/60 flex gap-gutter-sm justify-end">
                  <button className="inline-flex items-center justify-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30" onClick={() => setSelectedApp(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </ScaleIn>
        </div>
      )}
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

export default ProgrammeDetailPage;

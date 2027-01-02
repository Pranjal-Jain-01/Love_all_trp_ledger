// Assignment Detail Page
// Mirrors backend assignment detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';
import { assignmentService } from '../../services';

export function AssignmentDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [assign, setAssign] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSub, setSelectedSub] = useState(null);
  const [review, setReview] = useState({ score: '', notes: '' });
  const [reviewError, setReviewError] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const canUpdate = hasPermission('assign:update');
  const canReview = hasPermission('assign:review');

  useEffect(() => {
    loadAssignment();
  }, [id]);

  const loadAssignment = async () => {
    setLoading(true);
    try {
      const response = await assignmentService.getById(id);
      setAssign(response.data || response);
      const subs = await assignmentService.getSubmissions(id);
      setSubmissions(subs.data || subs || []);
    } catch (err) {
      console.error('Failed to load assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewChange = (e) => {
    const { name, value } = e.target;
    setReview(prev => ({ ...prev, [name]: value }));
    if (reviewError) setReviewError('');
  };

  const handleReview = async (decision) => {
    if (reviewing) return;
    if (!review.score) {
      setReviewError('Score is required');
      return;
    }
    setReviewError('');
    setReviewing(true);
    try {
      await assignmentService.review(id, {
        decision,
        score: Number(review.score),
        notes: review.notes,
      });
      setReview({ score: '', notes: '' });
      await loadAssignment();
    } catch (err) {
      alert(err.message || `Failed to ${decision} assignment`);
      // Inputs preserved so the user can retry.
    } finally {
      setReviewing(false);
    }
  };

  if (loading) return <DetailPageSkeleton />;
  if (!assign) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Assignment not found</div>
    </div>
  );

  const statusVariant = (status) => {
    switch (status) {
      case 'pending': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'assigned': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'in_progress': return 'bg-warning-container border border-warning/30 text-warning';
      case 'submitted': return 'bg-primary-container border border-primary/30 text-on-primary-container';
      case 'under_review': return 'bg-warning-container border border-warning/30 text-warning';
      case 'approved': return 'bg-success-container border border-success/30 text-success';
      case 'rejected': return 'bg-error-container border border-error/30 text-error';
      case 'completed': return 'bg-success-container border border-success/30 text-success';
      default: return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{assign.title}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{assign.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canUpdate && (
                  <Link
                    to={routes.assignment.edit(id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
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
              <div className="flex gap-gutter-md">
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'overview' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'submissions' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('submissions')}
                >
                  Submissions
                </button>
                {canReview && (
                  <button
                    className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'review' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                    onClick={() => setActiveTab('review')}
                  >
                    Review
                  </button>
                )}
              </div>

              <div className="tab-content mt-gutter-lg">
                {activeTab === 'overview' && (
                  <StaggeredList stagger={70} className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                        <h3 className="font-label text-label-md text-umber">Details</h3>
                        <span className={`inline-flex items-center justify-center min-w-[60px] rounded-md px-2 py-1 text-[10px] font-label uppercase tracking-wider ${statusVariant(assign.status)}`}>
                          {assign.status?.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="p-gutter-lg">
                        <dl className="space-y-gutter-sm">
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Type</dt>
                            <dd className="font-body text-body-sm text-on-surface">{assign.type}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Assigned To</dt>
                            <dd className="font-body text-body-sm text-on-surface">{assign.assignedToName}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Assigned By</dt>
                            <dd className="font-body text-body-sm text-on-surface">{assign.assignedByName}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Due Date</dt>
                            <dd className="font-body text-body-sm text-on-surface">{formatDate(assign.dueDate)}</dd>
                          </div>
                          <div>
                            <dt className="font-label text-label-sm text-on-surface-variant">Created</dt>
                            <dd className="font-body text-body-sm text-on-surface">{formatDate(assign.createdAt)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                      <div className="p-gutter-md border-b border-outline-variant/60">
                        <h3 className="font-label text-label-md text-umber">Description</h3>
                      </div>
                      <div className="p-gutter-lg">
                        <p className="font-body text-body-sm text-on-surface">{assign.description || 'No description provided'}</p>
                      </div>
                    </div>
                  </StaggeredList>
                )}

                {activeTab === 'submissions' && (
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md border-b border-outline-variant/60">
                      <h3 className="font-label text-label-md text-umber">Submissions</h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-surface-container-low border-b border-outline-variant/60">
                            <th className="p-gutter-md font-label text-label-sm text-umber">Submitted By</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Date</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Status</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Score</th>
                            <th className="p-gutter-md font-label text-label-sm text-umber">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {submissions.map((sub, index) => (
                            <tr key={sub.id} className="border-b border-outline-variant/30 hover:bg-surface-container-low/50 transition-colors duration-150" style={{ animationDelay: `${index * 50}ms` }}>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{sub.submittedByName}</td>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{formatDate(sub.submittedAt)}</td>
                              <td className="p-gutter-md">
                                <span className="inline-flex items-center justify-center min-w-[60px] rounded-md px-2 py-1 text-[10px] font-label uppercase tracking-wider bg-surface-container-low border border-outline-variant/60 text-secondary">
                                  {sub.status}
                                </span>
                              </td>
                              <td className="p-gutter-md font-body text-body-sm text-on-surface">{sub.score || 'N/A'}</td>
                              <td className="p-gutter-md">
                                <button
                                  onClick={() => setSelectedSub(sub)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2.5 py-1.5 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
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

                {activeTab === 'review' && canReview && (
                  <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="p-gutter-md border-b border-outline-variant/60">
                      <h3 className="font-label text-label-md text-umber">Review</h3>
                    </div>
                    <div className="p-gutter-lg">
                      {reviewError && (
                        <div className="mb-gutter-md p-gutter-sm rounded-md bg-error-container/50 text-error text-body-sm">
                          {reviewError}
                        </div>
                      )}
                      <form onSubmit={(e) => { e.preventDefault(); handleReview('approved'); }} className="space-y-gutter-lg">
                        <div className="space-y-gutter-xs">
                          <label className="block font-label text-label-md text-umber">Score *</label>
                          <input
                            type="number"
                            name="score"
                            min="0"
                            max="100"
                            step="1"
                            value={review.score}
                            onChange={handleReviewChange}
                            disabled={reviewing}
                            className="w-full px-3 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                          />
                        </div>
                        <div className="space-y-gutter-xs">
                          <label className="block font-label text-label-md text-umber">Review Notes</label>
                          <textarea
                            name="notes"
                            rows={4}
                            value={review.notes}
                            onChange={handleReviewChange}
                            disabled={reviewing}
                            className="w-full px-3 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                            placeholder="Enter your review notes..."
                          />
                        </div>
                        <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant/60">
                          <button
                            type="button"
                            disabled={reviewing}
                            onClick={() => setActiveTab('overview')}
                            className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                          >
                            Close
                          </button>
                          <button
                            type="submit"
                            disabled={reviewing}
                            className={`rounded-md bg-success text-on-success font-label text-label-md px-4 py-2 hover:bg-success transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30 ${reviewing ? 'opacity-60 cursor-not-allowed' : ''}`}
                          >
                            {reviewing ? 'Reviewing...' : 'Approve'}
                          </button>
                          <button
                            type="button"
                            disabled={reviewing}
                            onClick={() => handleReview('rejected')}
                            className={`rounded-md bg-error text-on-error font-label text-label-md px-4 py-2 hover:bg-error/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30 ${reviewing ? 'opacity-60 cursor-not-allowed' : ''}`}
                          >
                            Reject
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ScaleIn>
        </CardShell>
      </div>

      {/* In-page submission review drawer (no registered /submissions/:id route) */}
      {selectedSub && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-gutter-md" onClick={() => setSelectedSub(null)}>
          <div className="bg-surface-container-lowest rounded-md border border-outline-variant max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-umber">Submission Review</h3>
              <button
                className="rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                onClick={() => setSelectedSub(null)}
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="grid grid-cols-2 gap-gutter-lg">
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Submitted By</p>
                  <p className="font-body text-body-sm text-umber">{selectedSub.submittedByName}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Score</p>
                  <p className="font-body text-body-sm text-umber">{selectedSub.score ?? 'N/A'}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Status</p>
                  <p className="font-body text-body-sm text-umber">{selectedSub.status}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Submitted</p>
                  <p className="font-body text-body-sm text-umber">{formatDate(selectedSub.submittedAt)}</p>
                </div>
              </div>
              <div className="pt-gutter-md border-t border-outline-variant/60 flex gap-gutter-sm justify-end">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  onClick={() => setSelectedSub(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-7xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default AssignmentDetailPage;

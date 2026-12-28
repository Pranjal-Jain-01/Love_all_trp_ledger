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

export function AssignmentDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [assign, setAssign] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const canUpdate = hasPermission('assign:update');
  const canReview = hasPermission('assign:review');

  useEffect(() => {
    loadAssignment();
  }, [id]);

  const loadAssignment = async () => {
    setLoading(true);
    try {
      // const { assignmentService } = await import('../../services/assignment/assignment.service');
      // const response = await assignmentService.getById(id);
      // setAssign(response.data || response);
      // const subs = await assignmentService.getSubmissions(id);
      // setSubmissions(subs.data || subs);
      setAssign(null); // Placeholder
    } catch (err) {
      console.error('Failed to load assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page-loading">Loading...</div>;
  if (!assign) return <div className="page-error">Assignment not found</div>;

  const statusColors = {
    pending: 'secondary',
    assigned: 'info',
    in_progress: 'warning',
    submitted: 'primary',
    under_review: 'warning',
    approved: 'success',
    rejected: 'danger',
    completed: 'success',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page assignment-detail-page">
      <div className="page-header">
        <Link to={routes.assignment.list} className="back-link">← Back</Link>
        <div>
          <h1>{assign.title}</h1>
          <p>{assign.description || 'No description'}</p>
        </div>
        <div className="page-actions">
          {canUpdate && (
            <Link to={routes.assignment.edit(id)} className="btn btn-secondary">Edit</Link>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={activeTab === 'submissions' ? 'active' : ''} onClick={() => setActiveTab('submissions')}>
          Submissions
        </button>
        {canReview && (
          <button className={activeTab === 'review' ? 'active' : ''} onClick={() => setActiveTab('review')}>
            Review
          </button>
        )}
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <StaggeredList stagger={70} className="grid grid-2">
            <div className="card">
              <div className="card-header">
                <h3>Details</h3>
                <span className={`badge badge-${statusColors[assign.status] || 'secondary'}`}>
                  {assign.status?.replace('_', ' ')}
                </span>
              </div>
              <div className="card-body">
                <dl className="detail-list">
                  <dt>Type</dt>
                  <dd>{assign.type}</dd>
                  <dt>Assigned To</dt>
                  <dd>{assign.assignedToName}</dd>
                  <dt>Assigned By</dt>
                  <dd>{assign.assignedByName}</dd>
                  <dt>Due Date</dt>
                  <dd>{formatDate(assign.dueDate)}</dd>
                  <dt>Created</dt>
                  <dd>{formatDate(assign.createdAt)}</dd>
                </dl>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Description</h3>
              </div>
              <div className="card-body">
                <p>{assign.description || 'No description provided'}</p>
              </div>
            </div>
          </StaggeredList>
        )}

        {activeTab === 'submissions' && (
          <div className="card">
            <div className="card-header">
              <h3>Submissions</h3>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Submitted By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub, index) => (
                    <tr key={sub.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>{sub.submittedByName}</td>
                      <td>{formatDate(sub.submittedAt)}</td>
                      <td><span className="badge badge-info">{sub.status}</span></td>
                      <td>{sub.score || 'N/A'}</td>
                      <td>
                        <Link to={`/submissions/${sub.id}`} className="btn btn-sm btn-outline">Review</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'review' && canReview && (
          <div className="card">
            <div className="card-header">
              <h3>Review</h3>
            </div>
            <div className="card-body">
              <form className="review-form">
                <div className="form-group">
                  <label>Score</label>
                  <input type="number" min="0" max="100" step="1" className="form-control" />
                </div>
                <div className="form-group">
                  <label>Review Notes</label>
                  <textarea rows={4} className="form-control" placeholder="Enter your review notes..." />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-success">Approve</button>
                  <button type="button" className="btn btn-danger">Reject</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
    </SlideUp>
  );
}

export default AssignmentDetailPage;
// Contribution Detail Page
// Mirrors backend contribution detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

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
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // const response = await contributionService.getById(id);
      // setContrib(response.data || response);
      // const docs = await contributionService.getDocuments(id);
      // setDocuments(docs.data || docs);
      // const hist = await contributionService.getHistory(id);
      // setHistory(hist.data || hist);
      setContrib(null); // Placeholder
    } catch (err) {
      console.error('Failed to load contribution:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!window.confirm('Submit this contribution for review?')) return;
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // await contributionService.submit(id);
      loadContribution();
    } catch (err) {
      alert(err.message || 'Submit failed');
    }
  };

  const handleApprove = async () => {
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // await contributionService.approve(id);
      loadContribution();
    } catch (err) {
      alert(err.message || 'Approve failed');
    }
  };

  const handleReject = async () => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // await contributionService.reject(id, reason);
      loadContribution();
    } catch (err) {
      alert(err.message || 'Reject failed');
    }
  };

  if (loading) return <div className="page-loading">Loading...</div>;
  if (!contrib) return <div className="page-error">Contribution not found</div>;

  const statusColors = {
    draft: 'secondary',
    submitted: 'info',
    under_review: 'warning',
    approved: 'success',
    rejected: 'danger',
    withdrawn: 'secondary',
  };

  return (
    <div className="page contribution-detail-page">
      <div className="page-header">
        <Link to={routes.contribution.list} className="back-link">← Back</Link>
        <div>
          <h1>{contrib.title}</h1>
          <p>{contrib.description || 'No description'}</p>
        </div>
        <div className="page-actions">
          {contrib.status === 'draft' && canUpdate && (
            <Link to={routes.contribution.edit(id)} className="btn btn-secondary">Edit</Link>
          )}
          {contrib.status === 'draft' && canSubmit && (
            <button onClick={handleSubmit} className="btn btn-primary">Submit</button>
          )}
          {contrib.status === 'under_review' && canApprove && (
            <button onClick={handleApprove} className="btn btn-success">Approve</button>
          )}
          {contrib.status === 'under_review' && canReject && (
            <button onClick={handleReject} className="btn btn-danger">Reject</button>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={activeTab === 'documents' ? 'active' : ''} onClick={() => setActiveTab('documents')}>
          Documents
        </button>
        <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>
          History
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="grid grid-3">
            <div className="card stat-card">
              <div className="stat-value">{formatCurrency(contrib.amount, contrib.currency)}</div>
              <div className="stat-label">Amount</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">
                <span className={`badge badge-${statusColors[contrib.status] || 'secondary'}`}>
                  {contrib.status?.replace('_', ' ')}
                </span>
              </div>
              <div className="stat-label">Status</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">{contrib.programmeName || 'N/A'}</div>
              <div className="stat-label">Programme</div>
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="card">
            <div className="card-header">
              <h3>Documents</h3>
              <Link to={`${routes.contribution.detail(id)}/documents`} className="btn btn-sm btn-primary">Add Document</Link>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Uploaded</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(doc => (
                    <tr key={doc.id}>
                      <td>{doc.name}</td>
                      <td>{doc.fileType}</td>
                      <td>{formatDate(doc.createdAt)}</td>
                      <td>
                        <button className="btn btn-sm btn-outline">View</button>
                        <button className="btn btn-sm btn-outline">Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="card">
            <div className="card-header">
              <h3>History</h3>
            </div>
            <div className="timeline">
              {history.map((event, index) => (
                <div key={event.id || index} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="timeline-action">{event.action}</span>
                      <span className="timeline-date">{formatDate(event.createdAt)}</span>
                    </div>
                    <p className="timeline-user">By {event.user}</p>
                    {event.notes && <p className="timeline-notes">{event.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ContributionDetailPage;

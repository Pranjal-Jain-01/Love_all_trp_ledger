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

export function ProgrammeDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [prog, setProg] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const canUpdate = hasPermission('prog:update');
  const canPublish = hasPermission('prog:publish');
  const canManageApps = hasPermission('prog:manage_applications');

  useEffect(() => {
    loadProgramme();
  }, [id]);

  const loadProgramme = async () => {
    setLoading(true);
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // const response = await programmeService.getById(id);
      // setProg(response.data || response);
      // const apps = await programmeService.getApplications(id);
      // setApplications(apps.data || apps);
      setProg(null); // Placeholder
    } catch (err) {
      console.error('Failed to load programme:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // await programmeService.publish(id);
      loadProgramme();
    } catch (err) {
      alert(err.message || 'Publish failed');
    }
  };

  if (loading) return <div className="page-loading">Loading...</div>;
  if (!prog) return <div className="page-error">Programme not found</div>;

  const statusColors = {
    draft: 'secondary',
    published: 'success',
    archived: 'warning',
    closed: 'danger',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page programme-detail-page">
      <div className="page-header">
        <Link to={routes.programme.list} className="back-link">← Back</Link>
        <div>
          <h1>{prog.title}</h1>
          <p>{prog.shortDescription || 'No description'}</p>
        </div>
        <div className="page-actions">
          {prog.status === 'draft' && canUpdate && (
            <Link to={routes.programme.edit(id)} className="btn btn-secondary">Edit</Link>
          )}
          {prog.status === 'draft' && canPublish && (
            <button onClick={handlePublish} className="btn btn-primary">Publish</button>
          )}
          {canManageApps && (
            <Link to={routes.programme.applications(id)} className="btn btn-primary">
              Applications ({applications.length})
            </Link>
          )}
        </div>
      </div>

      <div className="tabs">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
          Overview
        </button>
        <button className={activeTab === 'applications' ? 'active' : ''} onClick={() => setActiveTab('applications')}>
          Applications
        </button>
        <button className={activeTab === 'criteria' ? 'active' : ''} onClick={() => setActiveTab('criteria')}>
          Criteria
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <StaggeredList stagger={70} className="grid grid-2">
            <div className="card">
              <div className="card-header">
                <h3>Details</h3>
                <span className={`badge badge-${statusColors[prog.status] || 'secondary'}`}>
                  {prog.status}
                </span>
              </div>
              <div className="card-body">
                <dl className="detail-list">
                  <dt>Description</dt>
                  <dd>{prog.description || 'N/A'}</dd>
                  <dt>Total Budget</dt>
                  <dd>{formatCurrency(prog.totalBudget, prog.currency)}</dd>
                  <dt>Allocated Budget</dt>
                  <dd>{formatCurrency(prog.allocatedBudget, prog.currency)}</dd>
                  <dt>Application Period</dt>
                  <dd>{formatDate(prog.applicationStartDate)} - {formatDate(prog.applicationEndDate)}</dd>
                  <dt>Programme Period</dt>
                  <dd>{formatDate(prog.startDate)} - {formatDate(prog.endDate)}</dd>
                  <dt>Created</dt>
                  <dd>{formatDate(prog.createdAt)}</dd>
                </dl>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Statistics</h3>
              </div>
              <div className="card-body">
                <div className="grid grid-2">
                  <div className="stat-card">
                    <div className="stat-value">{applications.length}</div>
                    <div className="stat-label">Applications</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{formatCurrency(prog.allocatedBudget, prog.currency)}</div>
                    <div className="stat-label">Allocated</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{prog.approvedCount || 0}</div>
                    <div className="stat-label">Approved</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value">{prog.pendingCount || 0}</div>
                    <div className="stat-label">Pending</div>
                  </div>
                </div>
              </div>
            </div>
          </StaggeredList>
        )}

        {activeTab === 'applications' && (
          <div className="card">
            <div className="card-header">
              <h3>Applications</h3>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app, index) => (
                    <tr key={app.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>{app.applicantName}</td>
                      <td>{app.title}</td>
                      <td>{formatCurrency(app.amount, app.currency)}</td>
                      <td><span className="badge badge-info">{app.status}</span></td>
                      <td>{formatDate(app.submittedAt)}</td>
                      <td>
                        <Link to={`/applications/${app.id}`} className="btn btn-sm btn-outline">Review</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'criteria' && (
          <div className="card">
            <div className="card-header">
              <h3>Eligibility & Evaluation Criteria</h3>
            </div>
            <div className="card-body">
              <div className="grid grid-2">
                <div>
                  <h4>Eligibility Criteria</h4>
                  <pre>{JSON.stringify(prog.eligibilityCriteria, null, 2)}</pre>
                </div>
                <div>
                  <h4>Evaluation Criteria</h4>
                  <pre>{JSON.stringify(prog.evaluationCriteria, null, 2)}</pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </SlideUp>
  );
}

export default ProgrammeDetailPage;
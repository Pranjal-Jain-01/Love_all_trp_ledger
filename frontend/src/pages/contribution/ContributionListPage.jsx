// Contribution List Page
// Mirrors backend contribution list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function ContributionListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canCreate = hasPermission('contrib:create');

  useEffect(() => {
    loadContributions();
  }, [currentOrganisation?.id]);

  const loadContributions = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // const response = await contributionService.list({ orgId: currentOrganisation.id });
      // setContributions(response.data || response);
      setContributions([]); // Placeholder
    } catch (err) {
      console.error('Failed to load contributions:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = contributions.filter(c =>
    c.title?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || c.status === statusFilter)
  );

  const statusColors = {
    draft: 'secondary',
    submitted: 'info',
    under_review: 'warning',
    approved: 'success',
    rejected: 'danger',
    withdrawn: 'secondary',
  };

  return (
    <div className="page contribution-list-page">
      <div className="page-header">
        <div>
          <h1>Contributions</h1>
          <p>Manage contributions</p>
        </div>
        {canCreate && (
          <Link to={routes.contribution.create} className="btn btn-primary">
            New Contribution
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search contributions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading contributions...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No contributions found</p>
              {canCreate && (
                <Link to={routes.contribution.create} className="btn btn-primary">
                  Create Contribution
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Programme</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Submitted By</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(contrib => (
                    <tr key={contrib.id}>
                      <td>
                        <Link to={routes.contribution.detail(contrib.id)}>
                          {contrib.title}
                        </Link>
                      </td>
                      <td>{contrib.programmeName || 'N/A'}</td>
                      <td>{formatCurrency(contrib.amount, contrib.currency)}</td>
                      <td>
                        <span className={`badge badge-${statusColors[contrib.status] || 'secondary'}`}>
                          {contrib.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{contrib.submittedBy}</td>
                      <td>{formatDate(contrib.createdAt)}</td>
                      <td>
                        <Link to={routes.contribution.detail(contrib.id)} className="btn btn-sm btn-outline">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ContributionListPage;
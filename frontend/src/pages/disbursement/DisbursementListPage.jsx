// Disbursement List Page
// Mirrors backend disbursement list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function DisbursementListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [disbursements, setDisbursements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canCreate = hasPermission('disb:create');
  const canViewSchedule = hasPermission('disb:schedule');

  useEffect(() => {
    loadDisbursements();
  }, [currentOrganisation?.id]);

  const loadDisbursements = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // const response = await disbursementService.list({ orgId: currentOrganisation.id });
      // setDisbursements(response.data || response);
      setDisbursements([]); // Placeholder
    } catch (err) {
      console.error('Failed to load disbursements:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSchedule = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // const response = await disbursementService.getSchedule({ orgId: currentOrganisation.id });
      // setDisbursements(response.data || response);
      setDisbursements([]); // Placeholder
    } catch (err) {
      console.error('Failed to load schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = disbursements.filter(d =>
    d.reference?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || d.status === statusFilter)
  );

  const statusColors = {
    pending: 'warning',
    scheduled: 'info',
    processing: 'primary',
    completed: 'success',
    failed: 'danger',
    cancelled: 'secondary',
  };

  return (
    <div className="page disbursement-list-page">
      <div className="page-header">
        <div>
          <h1>Disbursements</h1>
          <p>Manage fund disbursements</p>
        </div>
        <div className="page-actions">
          {canCreate && (
            <Link to={routes.disbursement.create} className="btn btn-primary">
              New Disbursement
            </Link>
          )}
          {canViewSchedule && (
            <Link to={routes.disbursement.schedule} className="btn btn-secondary">
              View Schedule
            </Link>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search disbursements..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="scheduled">Scheduled</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading disbursements...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No disbursements found</p>
              {canCreate && (
                <Link to={routes.disbursement.create} className="btn btn-primary">
                  Create Disbursement
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Contribution</th>
                    <th>Recipient</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Scheduled</th>
                    <th>Processed</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(disb => (
                    <tr key={disb.id}>
                      <td>{disb.reference}</td>
                      <td>{disb.contributionTitle || 'N/A'}</td>
                      <td>{disb.recipientName}</td>
                      <td>{formatCurrency(disb.amount, disb.currency)}</td>
                      <td>
                        <span className={`badge badge-${statusColors[disb.status] || 'secondary'}`}>
                          {disb.status}
                        </span>
                      </td>
                      <td>{disb.scheduledDate ? formatDate(disb.scheduledDate) : '—'}</td>
                      <td>{disb.processedDate ? formatDate(disb.processedDate) : '—'}</td>
                      <td>
                        <Link to={routes.disbursement.detail(disb.id)} className="btn btn-sm btn-outline">View</Link>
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

export default DisbursementListPage;
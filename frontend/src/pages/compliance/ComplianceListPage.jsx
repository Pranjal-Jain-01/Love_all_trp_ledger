// Compliance List Page
// Mirrors backend compliance list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function ComplianceListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canManage = hasPermission('compliance:manage');
  const canAudit = hasPermission('compliance:audit');

  useEffect(() => {
    loadRecords();
  }, [currentOrganisation?.id]);

  const loadRecords = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { complianceService } = await import('../../services/compliance/compliance.service');
      // const response = await complianceService.list({ orgId: currentOrganisation.id });
      // setRecords(response.data || response);
      setRecords([]); // Placeholder
    } catch (err) {
      console.error('Failed to load compliance records:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = records.filter(r =>
    (r.entityType + ' ' + r.entityId)?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || r.status === statusFilter)
  );

  const statusColors = {
    compliant: 'success',
    non_compliant: 'danger',
    pending_review: 'warning',
    requires_action: 'info',
  };

  return (
    <div className="page compliance-list-page">
      <div className="page-header">
        <div>
          <h1>Compliance</h1>
          <p>Manage compliance records</p>
        </div>
        <div className="page-actions">
          <Link to={routes.compliance.dashboard} className="btn btn-primary">
            Dashboard
          </Link>
          <Link to={routes.compliance.reports} className="btn btn-secondary">
            Reports
          </Link>
          {canAudit && (
            <Link to={routes.compliance.audit} className="btn btn-outline">
              Audit Trail
            </Link>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search compliance..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="compliant">Compliant</option>
              <option value="non_compliant">Non-Compliant</option>
              <option value="pending_review">Pending Review</option>
              <option value="requires_action">Requires Action</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading compliance records...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No compliance records found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Entity</th>
                    <th>Entity ID</th>
                    <th>Status</th>
                    <th>Last Reviewed</th>
                    <th>Next Review</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(record => (
                    <tr key={record.id}>
                      <td>{record.entityType}</td>
                      <td>{record.entityId}</td>
                      <td>
                        <span className={`badge badge-${statusColors[record.status] || 'secondary'}`}>
                          {record.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>{record.reviewedAt ? formatDate(record.reviewedAt) : '—'}</td>
                      <td>{record.nextReviewDate ? formatDate(record.nextReviewDate) : '—'}</td>
                      <td>
                        <Link to={`/compliance/${record.id}`} className="btn btn-sm btn-outline">View</Link>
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

export default ComplianceListPage;
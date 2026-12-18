// Compliance Audit Page
// Mirrors backend compliance audit route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function ComplianceAuditPage() {
  const { currentOrganisation } = useOrganisationContext();
  const [auditTrail, setAuditTrail] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    loadAuditTrail();
  }, [currentOrganisation?.id]);

  const loadAuditTrail = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { complianceService } = await import('../../services/compliance/compliance.service');
      // const response = await complianceService.getAuditTrail({ orgId: currentOrganisation.id });
      // setAuditTrail(response.data || response);
      setAuditTrail([]); // Placeholder
    } catch (err) {
      console.error('Failed to load audit trail:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = auditTrail.filter(entry =>
    (entry.userName || '').toLowerCase().includes(search.toLowerCase()) &&
    (!entityFilter || entry.entityType === entityFilter) &&
    (!actionFilter || entry.action === actionFilter)
  );

  const entityTypes = [...new Set(auditTrail.map(e => e.entityType))];
  const actions = [...new Set(auditTrail.map(e => e.action))];

  return (
    <div className="page compliance-audit-page">
      <div className="page-header">
        <Link to={routes.compliance.dashboard} className="back-link">← Back</Link>
        <h1>Audit Trail</h1>
        <p>View compliance audit trail</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search audit trail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)} className="form-select">
              <option value="">All Entities</option>
              {entityTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)} className="form-select">
              <option value="">All Actions</option>
              {actions.map(action => (
                <option key={action} value={action}>{action}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading audit trail...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No audit entries found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Entity</th>
                    <th>Entity ID</th>
                    <th>Changes</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((entry, index) => (
                    <tr key={entry.id || index}>
                      <td>{formatDate(entry.createdAt)}</td>
                      <td>{entry.userName || entry.userId}</td>
                      <td><span className="badge badge-info">{entry.action}</span></td>
                      <td>{entry.entityType}</td>
                      <td>{entry.entityId}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => alert(JSON.stringify(entry.changes, null, 2))}
                        >
                          View
                        </button>
                      </td>
                      <td>{entry.ipAddress}</td>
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

export default ComplianceAuditPage;
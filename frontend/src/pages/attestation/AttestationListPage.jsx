// Attestation List Page
// Mirrors backend attestation list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList } from '../../components/animations';

export function AttestationListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [attestations, setAttestations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canCreate = hasPermission('attest:create');
  const canViewPending = hasPermission('attest:verify');

  useEffect(() => {
    loadAttestations();
  }, [currentOrganisation?.id]);

  const loadAttestations = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { attestationService } = await import('../../services/attestation/attestation.service');
      // const response = await attestationService.list({ orgId: currentOrganisation.id });
      // setAttestations(response.data || response);
      setAttestations([]); // Placeholder
    } catch (err) {
      console.error('Failed to load attestations:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPending = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { attestationService } = await import('../../services/attestation/attestation.service');
      // const response = await attestationService.getPending({ orgId: currentOrganisation.id });
      // setAttestations(response.data || response);
      setAttestations([]); // Placeholder
    } catch (err) {
      console.error('Failed to load pending attestations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = attestations.filter(a =>
    a.title?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || a.status === statusFilter)
  );

  const statusColors = {
    pending: 'warning',
    verified: 'success',
    rejected: 'danger',
    expired: 'secondary',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page attestation-list-page">
      <div className="page-header">
        <div>
          <h1>Attestations</h1>
          <p>Manage attestations</p>
        </div>
        <div className="page-actions">
          {canCreate && (
            <Link to={routes.attestation.create} className="btn btn-primary">
              New Attestation
            </Link>
          )}
          {canViewPending && (
            <button onClick={loadPending} className="btn btn-secondary">
              View Pending
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search attestations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading attestations...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No attestations found</p>
              {canCreate && (
                <Link to={routes.attestation.create} className="btn btn-primary">
                  Create Attestation
                </Link>
              )}
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Contribution</th>
                    <th>Status</th>
                    <th>Attested By</th>
                    <th>Verified By</th>
                    <th>Expiry</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((att, index) => (
                    <tr key={att.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>
                        <Link to={routes.attestation.detail(att.id)}>
                          {att.title}
                        </Link>
                      </td>
                      <td>{att.contributionTitle || 'N/A'}</td>
                      <td>
                        <span className={`badge badge-${statusColors[att.status] || 'secondary'}`}>
                          {att.status}
                        </span>
                      </td>
                      <td>{att.attestedByName}</td>
                      <td>{att.verifiedByName || '—'}</td>
                      <td>{att.expiryDate ? formatDate(att.expiryDate) : '—'}</td>
                      <td>
                        <Link to={routes.attestation.detail(att.id)} className="btn btn-sm btn-outline">View</Link>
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
    </SlideUp>
  );
}

export default AttestationListPage;
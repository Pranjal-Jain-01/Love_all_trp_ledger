// Attestation List Page
// Mirrors backend attestation list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp } from '../../components/animations';
import { attestationService } from '../../services';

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
      const response = await attestationService.list({ orgId: currentOrganisation.id });
      setAttestations(response.data || response);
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
      const response = await attestationService.getPending({ orgId: currentOrganisation.id });
      setAttestations(response.data || response);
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

  const statusVariant = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'verified':
        return 'bg-success/10 text-success border border-success/20';
      case 'rejected':
        return 'bg-error/10 text-error border border-error/20';
      case 'expired':
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
    }
  };

  const inputClasses = () =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150 border-outline-variant`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Attestations</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage attestations</p>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={routes.attestation.create}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    New Attestation
                  </Link>
                )}
                {canViewPending && (
                  <button
                    onClick={loadPending}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 disabled:bg-surface-container-low/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">pending_actions</span>
                    View Pending
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="flex flex-col sm:flex-row gap-gutter-md items-end w-full">
              <div className="flex flex-col sm:flex-row gap-gutter-sm w-full sm:w-auto min-w-0">
                <input
                  type="text"
                  placeholder="Search attestations..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={inputClasses()}
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>

            <div className="mt-gutter-lg overflow-x-auto">
              {loading ? (
                <div className="p-gutter-lg font-body text-body-sm text-on-surface-variant text-center">
                  Loading attestations...
                </div>
              ) : filtered.length === 0 ? (
                <div className="p-gutter-lg text-center">
                  <p className="font-body text-body-sm text-on-surface-variant">No attestations found</p>
                  {canCreate && (
                    <Link
                      to={routes.attestation.create}
                      className="inline-flex items-center justify-center gap-2 mt-gutter-md rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                      Create Attestation
                    </Link>
                  )}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant">
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Title</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Contribution</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Attested By</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verified By</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Expiry</th>
                      <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((att, index) => (
                      <tr key={att.id} className="border-b border-outline-variant/60" style={{ animationDelay: `${index * 50}ms` }}>
                        <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                          <Link to={routes.attestation.detail(att.id)} className="text-primary hover:text-primary-hover hover:underline transition-colors duration-150">{att.title}</Link>
                        </td>
                        <td className="p-gutter-sm font-body text-body-sm text-on-surface">{att.contributionTitle || 'N/A'}</td>
                        <td className="p-gutter-sm">
                          <span className={`inline-flex items-center justify-center rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(att.status)}`}>
                            {att.status}
                          </span>
                        </td>
                        <td className="p-gutter-sm font-body text-body-sm text-on-surface">{att.attestedByName}</td>
                        <td className="p-gutter-sm font-body text-body-sm text-on-surface">{att.verifiedByName || '—'}</td>
                        <td className="p-gutter-sm font-body text-body-sm text-on-surface">{att.expiryDate ? formatDate(att.expiryDate) : '—'}</td>
                        <td className="p-gutter-sm text-right">
                          <Link
                            to={routes.attestation.detail(att.id)}
                            className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-[11px] px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-full mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default AttestationListPage;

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
            <Link
              to={routes.compliance.dashboard}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Audit Trail</h1>
            <p className="font-body text-body-sm text-on-surface-variant">View compliance audit trail</p>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex flex-col sm:flex-row gap-gutter-sm items-start sm:items-center">
                <input
                  type="text"
                  placeholder="Search audit trail..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
                <select
                  value={entityFilter}
                  onChange={(e) => setEntityFilter(e.target.value)}
                  className={inputClasses()}
                >
                  <option value="">All Entities</option>
                  {entityTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className={inputClasses()}
                >
                  <option value="">All Actions</option>
                  {actions.map(action => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <div className="font-body text-body-sm text-on-surface-variant text-center py-gutter-lg">
                    Loading audit trail...
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No audit entries found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">User</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Action</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity ID</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Changes</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">IP Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((entry, index) => (
                          <tr key={entry.id || index} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{formatDate(entry.createdAt)}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{entry.userName || entry.userId}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border bg-surface-container-low border-outline-variant/60 text-secondary`}>
                                {entry.action}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{entry.entityType}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{entry.entityId}</td>
                            <td className="p-gutter-sm">
                              <button
                                className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                onClick={() => alert(JSON.stringify(entry.changes, null, 2))}
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                View
                              </button>
                            </td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{entry.ipAddress}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardShell>
      </div>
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

export default ComplianceAuditPage;

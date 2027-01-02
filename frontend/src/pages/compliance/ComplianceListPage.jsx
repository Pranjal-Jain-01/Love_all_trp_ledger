// Compliance List Page
// Mirrors backend compliance list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { complianceService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ComplianceListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const canManage = hasPermission('compliance:manage');
  const canAudit = hasPermission('compliance:audit');

  useEffect(() => {
    loadRecords();
  }, [currentOrganisation?.id]);

  const loadRecords = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      const response = await complianceService.list({ orgId: currentOrganisation.id });
      setRecords(response.data || response || []);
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

  const statusVariant = (status) => {
    switch (status) {
      case 'compliant':
        return 'bg-success/10 text-success border border-success/20';
      case 'non_compliant':
        return 'bg-error/10 text-error border border-error/20';
      case 'pending_review':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'requires_action':
        return 'bg-info-container text-info border border-info/20';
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Compliance</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage compliance records</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <Link
                  to={routes.compliance.dashboard}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">dashboard</span>
                  Dashboard
                </Link>
                <Link
                  to={routes.compliance.reports}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">assessment</span>
                  Reports
                </Link>
                {canAudit && (
                  <Link
                    to={routes.compliance.audit}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">history</span>
                    Audit Trail
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center gap-gutter-md">
                <input
                  type="text"
                  placeholder="Search compliance..."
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
                  <option value="compliant">Compliant</option>
                  <option value="non_compliant">Non-Compliant</option>
                  <option value="pending_review">Pending Review</option>
                  <option value="requires_action">Requires Action</option>
                </select>
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <div className="font-body text-body-sm text-on-surface-variant text-center py-gutter-lg">
                    Loading compliance records...
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No compliance records found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity ID</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Last Reviewed</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Next Review</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(record => (
                          <tr key={record.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{record.entityType}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{record.entityId}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(record.status)}`}>
                                {record.status?.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{record.reviewedAt ? formatDate(record.reviewedAt) : '—'}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{record.nextReviewDate ? formatDate(record.nextReviewDate) : '—'}</td>
                            <td className="p-gutter-sm text-right">
                              <button
                                onClick={() => setSelectedRecord(record)}
                                className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                View
                              </button>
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
        </CardShell>
      </div>

      {/* In-page compliance record detail drawer (no registered /compliance/:id route) */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-gutter-md" onClick={() => setSelectedRecord(null)}>
          <div className="bg-surface-container-lowest rounded-md border border-outline-variant max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-umber">Compliance Record</h3>
              <button
                className="rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="grid grid-cols-2 gap-gutter-lg">
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Entity</p>
                  <p className="font-body text-body-sm text-umber">{selectedRecord.entityType}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Entity ID</p>
                  <p className="font-mono text-sm text-umber">{selectedRecord.entityId}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Status</p>
                  <p className="font-body text-body-sm text-umber">{selectedRecord.status?.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Last Reviewed</p>
                  <p className="font-mono text-sm text-umber">{selectedRecord.reviewedAt ? formatDate(selectedRecord.reviewedAt) : '—'}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Next Review</p>
                  <p className="font-mono text-sm text-umber">{selectedRecord.nextReviewDate ? formatDate(selectedRecord.nextReviewDate) : '—'}</p>
                </div>
              </div>
              <div className="pt-gutter-md border-t border-outline-variant/60 flex gap-gutter-sm justify-end">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  onClick={() => setSelectedRecord(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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

export default ComplianceListPage;

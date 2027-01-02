// Ledger List Page
// Mirrors backend ledger list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';
import { ledgerService } from '../../services';

export function LedgerListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [entries, setEntries] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const canCreate = hasPermission('ledger:create');
  const canReconcile = hasPermission('ledger:reconcile');

  const loadEntries = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      const response = await ledgerService.list({ orgId: currentOrganisation.id });
      setEntries(response.data || response);
    } catch (err) {
      console.error('Failed to load ledger entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    if (!currentOrganisation?.id) return;
    try {
      const response = await ledgerService.getSummary({ orgId: currentOrganisation.id });
      setSummary(response.data || response);
    } catch (err) {
      console.error('Failed to load summary:', err);
    }
  };

  useEffect(() => {
    loadEntries();
    loadSummary();
  }, [currentOrganisation?.id]);

  const filtered = entries.filter(e =>
    (e.reference || '').toLowerCase().includes(search.toLowerCase()) &&
    (!typeFilter || e.type === typeFilter)
  );

  const typeLabels = {
    debit: 'Debit',
    credit: 'Credit',
    transfer: 'Transfer',
    adjustment: 'Adjustment',
  };

  const typeVariant = (type) => {
    switch (type) {
      case 'debit':
        return 'bg-error/10 text-error border border-error/20';
      case 'credit':
        return 'bg-success/10 text-success border border-success/20';
      case 'transfer':
        return 'bg-info-container text-info border border-info/20';
      case 'adjustment':
        return 'bg-warning/10 text-warning border border-warning/20';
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Ledger</h1>
                <p className="font-body text-body-sm text-on-surface-variant">View ledger entries</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={`${routes.ledger.entries}/new`}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    New Entry
                  </Link>
                )}
                {canReconcile && (
                  <button
                    onClick={async () => {
                      if (!window.confirm('Reconcile the ledger for this organisation?')) return;
                      try {
                        await ledgerService.reconcile({ orgId: currentOrganisation.id });
                        await loadEntries();
                        await loadSummary();
                      } catch (err) {
                        alert(err.message || 'Reconciliation failed');
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>
                    Reconcile
                  </button>
                )}
                <Link
                  to={routes.ledger.export}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">file_download</span>
                  Export
                </Link>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {summary && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg mb-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Total Entries</div>
                    <div className="font-mono text-body-lg text-umber font-semibold">{summary.totalEntries || 0}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Total Debits</div>
                    <div className="font-mono text-body-lg text-error font-semibold">{summary.totalDebits ? formatCurrency(summary.totalDebits, summary.currency || 'USD') : '—'}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Total Credits</div>
                    <div className="font-mono text-body-lg text-success font-semibold">{summary.totalCredits ? formatCurrency(summary.totalCredits, summary.currency || 'USD') : '—'}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
                <div className="flex flex-col md:flex-row gap-gutter-sm">
                  <input
                    type="text"
                    placeholder="Search ledger..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={inputClasses()}
                  />
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className={inputClasses()}
                  >
                    <option value="">All Types</option>
                    {Object.entries(typeLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="p-gutter-lg">
                {loading ? (
                  <TableSkeleton rowCount={4} />
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No ledger entries found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Reference</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Type</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Account</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Description</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Related</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((entry) => (
                          <tr key={entry.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                            <td className="p-gutter-sm font-mono text-sm text-on-surface">{entry.reference}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${typeVariant(entry.type)}`}>
                                {typeLabels[entry.type] || entry.type}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{entry.accountName || entry.accountId}</td>
                            <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">
                              {entry.type === 'credit' ? '+' : entry.type === 'debit' ? '-' : ''}
                              {formatCurrency(entry.amount, entry.currency)}
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{entry.description}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                              {entry.relatedEntityType && entry.relatedEntityId && (
                                <span>{entry.relatedEntityType} #{entry.relatedEntityId}</span>
                              )}
                            </td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(entry.createdAt)}</td>
                            <td className="p-gutter-sm text-right">
                              <Link
                                to={routes.ledger.detail(entry.id)}
                                className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                              >
                                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">visibility</span>
                                View
                              </Link>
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

export default LedgerListPage;

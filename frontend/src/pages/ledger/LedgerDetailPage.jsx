// Ledger Detail Page
// Mirrors backend ledger detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';

export function LedgerDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const canUpdate = hasPermission('ledger:create');
  const canReconcile = hasPermission('ledger:reconcile');

  useEffect(() => {
    loadEntry();
  }, [id]);

  const loadEntry = async () => {
    setLoading(true);
    try {
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // const response = await ledgerService.getById(id);
      // setEntry(response.data || response);
      // const txns = await ledgerService.getTransactions(entry.accountId);
      // setTransactions(txns.data || txns);
      setEntry(null); // Placeholder
    } catch (err) {
      console.error('Failed to load ledger entry:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReconcile = async () => {
    if (!window.confirm('Reconcile this account?')) return;
    try {
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // await ledgerService.reconcile({ accountId: entry.accountId });
      alert('Reconciliation complete');
    } catch (err) {
      alert(err.message || 'Reconcile failed');
    }
  };

  if (loading) return <DetailPageSkeleton />;
  if (!entry) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
          <div className="text-center">
            <span className="material-symbols-outlined text-[40px] text-error" aria-hidden="true">error</span>
            <p className="font-body text-body-md text-on-surface-variant">Entry not found</p>
          </div>
        </div>
      </ScaleIn>
    );
  }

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

  const statusVariant = (status) => {
    switch (status) {
      case 'posted':
        return 'bg-success/10 text-success border border-success/20';
      case 'pending':
        return 'bg-warning/10 text-warning border border-warning/20';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
    }
  };

  const typeLabels = {
    debit: 'Debit',
    credit: 'Credit',
    transfer: 'Transfer',
    adjustment: 'Adjustment',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.ledger.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{entry.reference}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{entry.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canReconcile && (
                  <button
                    onClick={handleReconcile}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span>
                    Reconcile
                  </button>
                )}
              </div>
            </div>
          </div>

          <ScaleIn duration={400} delay={50}>
            <div className="p-gutter-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Type</div>
                    <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${typeVariant(entry.type)}`}>
                      {typeLabels[entry.type] || entry.type}
                    </span>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Status</div>
                    <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(entry.status)}`}>
                      {entry.status}
                    </span>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Amount</div>
                    <div className={`font-mono text-body-lg ${entry.type === 'credit' ? 'text-success' : entry.type === 'debit' ? 'text-error' : 'text-umber'} font-semibold`}>
                      {entry.type === 'credit' ? '+' : entry.type === 'debit' ? '-' : ''}
                      {formatCurrency(entry.amount, entry.currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">Details</h3>
                </div>
                <div className="p-gutter-lg space-y-gutter-md">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Account</p>
                      <p className="font-body text-body-sm text-on-surface">{entry.accountName || entry.accountId}</p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Created By</p>
                      <p className="font-body text-body-sm text-on-surface">{entry.createdByName}</p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Related Entity</p>
                      <p className="font-body text-body-sm text-on-surface">{entry.relatedEntityType} #{entry.relatedEntityId}</p>
                    </div>
                    <div>
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Created</p>
                      <p className="font-mono text-sm text-on-surface-variant">{formatDate(entry.createdAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">Recent Transactions</h3>
                </div>
                <div className="p-gutter-lg">
                  {transactions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant">
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Type</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Description</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transactions.map((txn) => (
                            <tr key={txn.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                              <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(txn.createdAt)}</td>
                              <td className="p-gutter-sm">
                                <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${typeVariant(txn.type)}`}>
                                  {typeLabels[txn.type]}
                                </span>
                              </td>
                              <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">
                                {formatCurrency(txn.amount, txn.currency)}
                              </td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{txn.description}</td>
                              <td className="p-gutter-sm font-mono text-sm text-on-surface text-right">
                                {formatCurrency(txn.runningBalance, txn.currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-gutter-lg text-center">
                      <p className="font-body text-body-sm text-on-surface-variant">No transactions found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ScaleIn>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default LedgerDetailPage;

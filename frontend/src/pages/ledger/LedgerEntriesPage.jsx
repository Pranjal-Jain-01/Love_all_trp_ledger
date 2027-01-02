// Ledger Entries Page
// Mirrors backend ledger entries route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp } from '../../components/animations';
import { CardGridSkeleton } from '@/components/skeletons';
import { ledgerService } from '../../services';

export function LedgerEntriesPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const canCreate = hasPermission('ledger:create');

  useEffect(() => {
    loadAccounts();
  }, [currentOrganisation?.id]);

  const loadAccounts = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      const response = await ledgerService.list({ orgId: currentOrganisation.id, groupBy: 'account' });
      setAccounts(response.data || response);
    } catch (err) {
      console.error('Failed to load accounts:', err);
    } finally {
      setLoading(false);
    }
  };

  const balanceVariant = (balance) => {
    if (balance >= 0) return 'bg-success/10 text-success border border-success/20';
    return 'bg-error/10 text-error border border-error/20';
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Ledger Entries by Account</h1>
                <p className="font-body text-body-sm text-on-surface-variant">View transactions grouped by account</p>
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
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {loading ? (
              <CardGridSkeleton cardCount={4} />
            ) : accounts.length === 0 ? (
              <div className="py-gutter-lg text-center">
                <p className="font-body text-body-sm text-on-surface-variant">No accounts found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {accounts.map((account) => (
                  <Link
                    key={account.id}
                    to={routes.ledger.detail(account.id)}
                    className="flex flex-col rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden hover:border-primary/50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <div className="p-gutter-md flex items-center justify-between">
                      <h3 className="font-body text-body-md text-umber font-semibold">{account.name || account.id}</h3>
                      <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${balanceVariant(account.balance)}`}>
                        {formatCurrency(account.balance, account.currency)}
                      </span>
                    </div>
                    <div className="p-gutter-md flex-grow">
                      <p className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Type</p>
                      <p className="font-body text-body-sm text-on-surface">{account.type}</p>
                    </div>
                    <div className="p-gutter-md border-t border-outline-variant/60">
                      <div className="flex justify-between gap-gutter-md">
                        <span className="font-mono text-xs text-on-surface-variant">Transactions: {account.transactionCount || 0}</span>
                        <span className="font-mono text-xs text-on-surface-variant">Last: {account.lastTransactionDate ? formatDate(account.lastTransactionDate) : '—'}</span>
                      </div>
                    </div>
                </Link>
              ))}
              </div>
            )}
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

export default LedgerEntriesPage;

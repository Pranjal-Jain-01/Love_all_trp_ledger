// Ledger Entries Page
// Mirrors backend ledger entries route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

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
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // const response = await ledgerService.list({ orgId: currentOrganisation.id, groupBy: 'account' });
      // setAccounts(response.data || response);
      setAccounts([]); // Placeholder
    } catch (err) {
      console.error('Failed to load accounts:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page ledger-entries-page">
      <div className="page-header">
        <Link to={routes.ledger.list} className="back-link">← Back</Link>
        <div>
          <h1>Ledger Entries by Account</h1>
          <p>View transactions grouped by account</p>
        </div>
        <div className="page-actions">
          {canCreate && (
            <Link to={`${routes.ledger.entries}/new`} className="btn btn-primary">
              New Entry
            </Link>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="loading">Loading accounts...</div>
          ) : accounts.length === 0 ? (
            <div className="empty-state">
              <p>No accounts found</p>
            </div>
          ) : (
            <div className="grid grid-cards">
              {accounts.map(account => (
                <Link key={account.id} to={routes.ledger.detail(account.id)} className="account-card">
                  <div className="account-card-header">
                    <h3>{account.name || account.id}</h3>
                    <span className={`badge badge-${account.balance >= 0 ? 'success' : 'danger'}`}>
                      {formatCurrency(account.balance, account.currency)}
                    </span>
                  </div>
                  <p className="account-type">{account.type}</p>
                  <div className="account-stats">
                    <span>Transactions: {account.transactionCount || 0}</span>
                    <span>Last: {account.lastTransactionDate ? formatDate(account.lastTransactionDate) : '—'}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LedgerEntriesPage;
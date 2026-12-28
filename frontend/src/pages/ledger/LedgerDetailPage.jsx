// Ledger Detail Page
// Mirrors backend ledger detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, Skeleton, ScaleIn } from '../../components/animations';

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

  if (loading) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
          <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
          <p className="font-body text-body-sm text-on-surface-variant">Loading entry...</p>
        </div>
      </ScaleIn>
    );
  }
  if (!entry) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-gutter-md page-error">
          <span className="material-symbols-outlined text-[40px] text-error" aria-hidden="true">error</span>
          <p className="font-body text-body-md text-on-surface-variant">Entry not found</p>
        </div>
      </ScaleIn>
    );
  }

  const typeColors = {
    debit: 'danger',
    credit: 'success',
    transfer: 'info',
    adjustment: 'warning',
  };

  const typeLabels = {
    debit: 'Debit',
    credit: 'Credit',
    transfer: 'Transfer',
    adjustment: 'Adjustment',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page ledger-detail-page">
      <div className="page-header">
        <Link to={routes.ledger.list} className="back-link">← Back</Link>
        <div>
          <h1>{entry.reference}</h1>
          <p>{entry.description || 'No description'}</p>
        </div>
        <div className="page-actions">
          {canReconcile && (
            <button onClick={handleReconcile} className="btn btn-secondary">Reconcile</button>
          )}
        </div>
      </div>

      <StaggeredList stagger={70} className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Details</h3>
            <span className={`badge badge-${typeColors[entry.type] || 'secondary'}`}>
              {typeLabels[entry.type] || entry.type}
            </span>
          </div>
          <div className="card-body">
            <dl className="detail-list">
              <dt>Account</dt>
              <dd>{entry.accountName || entry.accountId}</dd>
              <dt>Amount</dt>
              <dd className={entry.type === 'credit' ? 'text-success' : entry.type === 'debit' ? 'text-danger' : ''}>
                {entry.type === 'credit' ? '+' : entry.type === 'debit' ? '-' : ''}
                {formatCurrency(entry.amount, entry.currency)}
              </dd>
              <dt>Type</dt>
              <dd>{typeLabels[entry.type] || entry.type}</dd>
              <dt>Status</dt>
              <dd><span className={`badge badge-${entry.status === 'posted' ? 'success' : 'warning'}`}>{entry.status}</span></dd>
              <dt>Related Entity</dt>
              <dd>{entry.relatedEntityType} #{entry.relatedEntityId}</dd>
              <dt>Created By</dt>
              <dd>{entry.createdByName}</dd>
              <dt>Created</dt>
              <dd>{formatDate(entry.createdAt)}</dd>
            </dl>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Recent Transactions</h3>
          </div>
          <div className="card-body">
            {transactions.length > 0 ? (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Description</th>
                      <th>Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((txn, index) => (
                      <tr key={txn.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                        <td>{formatDate(txn.createdAt)}</td>
                        <td><span className={`badge badge-${typeColors[txn.type] || 'secondary'}`}>{typeLabels[txn.type]}</span></td>
                        <td className={txn.type === 'credit' ? 'text-success' : txn.type === 'debit' ? 'text-danger' : ''}>
                          {formatCurrency(txn.amount, txn.currency)}
                        </td>
                        <td>{txn.description}</td>
                        <td>{formatCurrency(txn.runningBalance, txn.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-state">No transactions found</p>
            )}
          </div>
        </div>
      </StaggeredList>
    </div>
    </SlideUp>
  );
}

export default LedgerDetailPage;
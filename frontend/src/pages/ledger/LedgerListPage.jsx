// Ledger List Page
// Mirrors backend ledger list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, Skeleton } from '../../components/animations';

export function LedgerListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const canCreate = hasPermission('ledger:create');
  const canReconcile = hasPermission('ledger:reconcile');

  useEffect(() => {
    loadEntries();
  }, [currentOrganisation?.id]);

  const loadEntries = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // const response = await ledgerService.list({ orgId: currentOrganisation.id });
      // setEntries(response.data || response);
      setEntries([]); // Placeholder
    } catch (err) {
      console.error('Failed to load ledger entries:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    if (!currentOrganisation?.id) return;
    try {
      // const { ledgerService } = await import('../../services/ledger/ledger.service');
      // const response = await ledgerService.getSummary({ orgId: currentOrganisation.id });
      // Return summary data
    } catch (err) {
      console.error('Failed to load summary:', err);
    }
  };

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

  const typeColors = {
    debit: 'danger',
    credit: 'success',
    transfer: 'info',
    adjustment: 'warning',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page ledger-list-page">
      <div className="page-header">
        <div>
          <h1>Ledger</h1>
          <p>View ledger entries</p>
        </div>
        <div className="page-actions">
          {canCreate && (
            <Link to={`${routes.ledger.entries}/new`} className="btn btn-primary">
              New Entry
            </Link>
          )}
          {canReconcile && (
            <button className="btn btn-secondary">Reconcile</button>
          )}
          <Link to={routes.ledger.export} className="btn btn-outline">Export</Link>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search ledger..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-select">
              <option value="">All Types</option>
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="flex flex-col items-center gap-gutter-sm py-12">
              <Skeleton width="48px" height="48px" radius="full" className="mx-auto" />
              <p className="font-body text-body-sm text-on-surface-variant">Loading ledger...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No ledger entries found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Type</th>
                    <th>Account</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Related</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((entry, index) => (
                    <tr key={entry.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>{entry.reference}</td>
                      <td>
                        <span className={`badge badge-${typeColors[entry.type] || 'secondary'}`}>
                          {typeLabels[entry.type] || entry.type}
                        </span>
                      </td>
                      <td>{entry.accountName || entry.accountId}</td>
                      <td className={entry.type === 'credit' ? 'text-success' : entry.type === 'debit' ? 'text-danger' : ''}>
                        {entry.type === 'credit' ? '+' : entry.type === 'debit' ? '-' : ''}
                        {formatCurrency(entry.amount, entry.currency)}
                      </td>
                      <td>{entry.description}</td>
                      <td>
                        {entry.relatedEntityType && entry.relatedEntityId && (
                          <span>{entry.relatedEntityType} #{entry.relatedEntityId}</span>
                        )}
                      </td>
                      <td>{formatDate(entry.createdAt)}</td>
                      <td>
                        <Link to={routes.ledger.detail(entry.id)} className="btn btn-sm btn-outline">View</Link>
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

export default LedgerListPage;

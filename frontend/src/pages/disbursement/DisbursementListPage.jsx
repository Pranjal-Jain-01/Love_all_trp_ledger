// Disbursement List Page
// Mirrors backend disbursement list route (GET /api/disbursements)

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { useApi } from '../../hooks/useApi';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { disbursementService } from '../../services/disbursement/disbursement.service';
import { SlideUp, StaggeredList } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';

export function DisbursementListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const canCreate = hasPermission('disb:create');
  const canViewSchedule = hasPermission('disb:schedule');

  const { data, loading, error, refetch } = useApi(
    () => {
      if (!currentOrganisation?.id) return Promise.resolve({ data: [] });
      return disbursementService.list({ orgId: currentOrganisation.id });
    },
    [currentOrganisation?.id]
  );

  const disbursements = data?.data || [];

  const filtered = disbursements.filter(d =>
    d.reference?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || d.status === statusFilter)
  );

  const statusColors = {
    pending: 'warning',
    scheduled: 'info',
    processing: 'primary',
    completed: 'success',
    failed: 'danger',
    cancelled: 'secondary',
  };

  const statusVariant = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'scheduled':
        return 'bg-info-container text-info border border-info/20';
      case 'processing':
        return 'bg-primary-container text-on-primary-container border border-primary/30';
      case 'completed':
        return 'bg-success/10 text-success border border-success/20';
      case 'failed':
        return 'bg-error/10 text-error border border-error/20';
      case 'cancelled':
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Disbursements</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage fund disbursements</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canCreate && (
                  <Link
                    to={routes.disbursement.create}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                    New Disbursement
                  </Link>
                )}
                {canViewSchedule && (
                  <Link
                    to={routes.disbursement.schedule}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">schedule</span>
                    View Schedule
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
                  placeholder="Search disbursements..."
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
                  <option value="scheduled">Scheduled</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="p-gutter-lg">
                {error ? (
                  <DataError onRetry={refetch} />
                ) : loading ? (
                  <TableSkeleton rowCount={4} />
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No disbursements found</p>
                    {canCreate && (
                      <Link
                        to={routes.disbursement.create}
                        className="inline-flex items-center justify-center gap-2 mt-gutter-md rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                        Create Disbursement
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Reference</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Contribution</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Recipient</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Amount</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Scheduled</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Processed</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((disb, i) => (
                          <tr key={disb.id} className="animate-slide-up border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150" style={{ animationDelay: `${i * 50}ms` }}>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.reference}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.contributionTitle || 'N/A'}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.recipientName}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{formatCurrency(disb.amount, disb.currency)}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(disb.status)}`}>
                                {disb.status}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.scheduledDate ? formatDate(disb.scheduledDate) : '—'}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.processedDate ? formatDate(disb.processedDate) : '—'}</td>
                            <td className="p-gutter-sm text-right">
                              <Link
                                to={routes.disbursement.detail(disb.id)}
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

export default DisbursementListPage;

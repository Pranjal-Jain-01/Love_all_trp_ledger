// Disbursement Schedule Page
// Mirrors backend disbursement schedule route (GET /api/disbursements/upcoming)

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useApi } from '../../hooks/useApi';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { disbursementService } from '../../services/disbursement/disbursement.service';
import { SlideUp, ScaleIn } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';

export function DisbursementSchedulePage() {
  const { currentOrganisation } = useOrganisationContext();
  const [view, setView] = useState('list'); // list, calendar

  const { data, loading, error, refetch } = useApi(
    () => {
      if (!currentOrganisation?.id) return Promise.resolve({ data: [] });
      return disbursementService.getSchedule({ orgId: currentOrganisation.id });
    },
    [currentOrganisation?.id]
  );

  const schedule = data?.data || [];

  const statusColors = {
    pending: 'warning',
    scheduled: 'info',
    processing: 'primary',
    completed: 'success',
    failed: 'danger',
    cancelled: 'secondary',
  };

  // Group by date for calendar view
  const scheduleByDate = schedule.reduce((acc, disb) => {
    const date = disb.scheduledDate?.split('T')[0] || 'unscheduled';
    if (!acc[date]) acc[date] = [];
    acc[date].push(disb);
    return acc;
  }, {});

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

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.disbursement.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Disbursement Schedule</h1>
                <p className="font-body text-body-sm text-on-surface-variant">View and manage scheduled disbursements</p>
              </div>
              <div className="flex gap-gutter-sm">
                <button
                  className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${view === 'list' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setView('list')}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">list</span>
                  List View
                </button>
                <button
                  className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${view === 'calendar' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setView('calendar')}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">calendar_today</span>
                  Calendar View
                </button>
              </div>
            </div>
          </div>

          {view === 'list' && (
            <ScaleIn duration={400} delay={50}>
              <div className="p-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  {error ? (
                    <DataError onRetry={refetch} />
                  ) : loading ? (
                    <TableSkeleton rowCount={4} />
                  ) : schedule.length === 0 ? (
                    <div className="p-gutter-lg text-center">
                      <p className="font-body text-body-sm text-on-surface-variant">No scheduled disbursements</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant">
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Reference</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Recipient</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Amount</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                            <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {schedule.map((disb, index) => (
                            <tr key={disb.id} className="animate-slide-up border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150" style={{ animationDelay: `${index * 50}ms` }}>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{formatDate(disb.scheduledDate)}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.reference}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{disb.recipientName}</td>
                              <td className="p-gutter-sm font-body text-body-sm text-on-surface">{formatCurrency(disb.amount, disb.currency)}</td>
                              <td className="p-gutter-sm">
                                <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(disb.status)}`}>
                                  {disb.status}
                                </span>
                              </td>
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
            </ScaleIn>
          )}

          {view === 'calendar' && (
            <ScaleIn duration={400} delay={50}>
              <div className="p-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  {error ? (
                    <DataError onRetry={refetch} />
                  ) : loading ? (
                    <TableSkeleton rowCount={4} />
                  ) : (
                    <div className="space-y-gutter-md">
                      {Object.entries(scheduleByDate)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([date, disbursements]) => (
                          <div key={date} className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                            <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                              <h4 className="font-label text-label-md text-umber">{formatDate(date)}</h4>
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(disbursements[0]?.status || 'pending')}`}>
                                {disbursements.length} disbursement(s)
                              </span>
                            </div>
                            <div className="p-gutter-lg space-y-gutter-sm">
                              {disbursements.map(disb => (
                                <Link
                                  key={disb.id}
                                  to={routes.disbursement.detail(disb.id)}
                                  className="block rounded-md border border-outline-variant/60 bg-surface-container-low p-gutter-sm hover:bg-surface-container-low/90 transition-colors duration-150"
                                >
                                  <div className="flex justify-between items-start">
                                    <span className="font-mono text-xs text-on-surface-variant">{disb.reference}</span>
                                    <span className="font-body text-body-sm text-on-surface">{formatCurrency(disb.amount, disb.currency)}</span>
                                  </div>
                                  <span className={`inline-block mt-gutter-xs rounded-sm px-2 py-0.5 font-mono text-[10px] border ${statusVariant(disb.status)}`}>
                                    {disb.status}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      {Object.keys(scheduleByDate).length === 0 && (
                        <div className="p-gutter-lg text-center">
                          <p className="font-body text-body-sm text-on-surface-variant">No scheduled disbursements</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </ScaleIn>
          )}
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

export default DisbursementSchedulePage;

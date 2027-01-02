// Disbursement Detail Page
// Mirrors backend disbursement detail route (GET /api/disbursements/:id)

import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useRole } from '../../hooks/useRole';
import { useApi } from '../../hooks/useApi';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { disbursementService } from '../../services/disbursement/disbursement.service';
import { SlideUp, StaggeredList } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';

export function DisbursementDetailPage() {
  const { id } = useParams();
  const { hasPermission } = useRole();
  const [history] = useState([]);

  const canProcess = hasPermission('disb:process');
  const canSchedule = hasPermission('disb:schedule');

  const { data, loading, error, refetch } = useApi(
    () => disbursementService.getById(id),
    [id]
  );

  const disb = data?.data || null;

  const handleProcess = async () => {
    try {
      await disbursementService.process(id);
      refetch();
    } catch (err) {
      alert(err.message || 'Process failed');
    }
  };

  const handleCancel = async () => {
    const reason = prompt('Reason for cancellation:');
    if (!reason) return;
    try {
      await disbursementService.cancel(id, reason);
      refetch();
    } catch (err) {
      alert(err.message || 'Cancel failed');
    }
  };

  if (loading) return <DetailPageSkeleton />;
  if (error) return <DataError onRetry={refetch} />;
  if (!disb) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Disbursement not found</div>
    </div>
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{disb.reference}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Disbursement Details</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {disb.status === 'pending' && canProcess && (
                  <button
                    onClick={handleProcess}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">play_arrow</span>
                    Process
                  </button>
                )}
                {disb.status === 'scheduled' && canSchedule && (
                  <Link
                    to={routes.disbursement.schedule}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">schedule</span>
                    Reschedule
                  </Link>
                )}
                {['pending', 'scheduled'].includes(disb.status) && (
                  <button
                    onClick={handleCancel}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-error text-on-error font-label text-label-sm px-3 py-2 hover:bg-error/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">clear</span>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>

          <ScaleIn duration={400} delay={50}>
            <StaggeredList className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg" stagger={70}>
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                  <h3 className="font-label text-label-md text-umber">Details</h3>
                  <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(disb.status)}`}>
                    {disb.status}
                  </span>
                </div>
                <div className="p-gutter-lg">
                  <dl className="space-y-gutter-sm">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Contribution</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.contributionTitle || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Recipient</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.recipientName}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Account</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.recipientAccount}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Amount</dt>
                      <dd className="font-body text-body-sm text-on-surface">{formatCurrency(disb.amount, disb.currency)}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Scheduled Date</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.scheduledDate ? formatDate(disb.scheduledDate) : '—'}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Processed Date</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.processedDate ? formatDate(disb.processedDate) : '—'}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Retry Count</dt>
                      <dd className="font-body text-body-sm text-on-surface">{disb.retryCount || 0}</dd>
                    </div>
                    {disb.failureReason && (
                      <>
                        <div>
                          <dt className="font-label text-label-sm text-on-surface-variant">Failure Reason</dt>
                          <dd className="font-body text-body-sm text-error">{disb.failureReason}</dd>
                        </div>
                      </>
                    )}
                  </dl>
                </div>
              </div>

              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">History</h3>
                </div>
                <div className="p-gutter-lg">
                  <div className="space-y-gutter-md">
                    {history.map((event, index) => (
                      <div key={event.id || index} className="relative pl-gutter-lg border-l border-outline-variant/30">
                        <span className="absolute -left-[3px] top-0 w-2 h-2 rounded-full bg-primary"></span>
                        <div className="flex justify-between items-start gap-gutter-sm">
                          <div className="flex gap-gutter-sm">
                            <span className="font-label text-label-sm text-primary">{event.action}</span>
                            <span className="font-mono text-[11px] text-on-surface-variant">{formatDate(event.createdAt)}</span>
                          </div>
                        </div>
                        <p className="mt-gutter-xs font-body text-body-sm text-on-surface">By {event.user}</p>
                        {event.notes && (
                          <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{event.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </StaggeredList>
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

export default DisbursementDetailPage;

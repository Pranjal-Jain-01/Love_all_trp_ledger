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

  if (loading) return <div className="page-loading">Loading...</div>;
  if (error) return <DataError onRetry={refetch} />;
  if (!disb) return <div className="page-error">Disbursement not found</div>;

  const statusColors = {
    pending: 'warning',
    scheduled: 'info',
    processing: 'primary',
    completed: 'success',
    failed: 'danger',
    cancelled: 'secondary',
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page disbursement-detail-page">
      <div className="page-header">
        <Link to={routes.disbursement.list} className="back-link">← Back</Link>
        <div>
          <h1>{disb.reference}</h1>
          <p>Disbursement Details</p>
        </div>
        <div className="page-actions">
          {disb.status === 'pending' && canProcess && (
            <button onClick={handleProcess} className="btn btn-primary">Process</button>
          )}
          {disb.status === 'scheduled' && canSchedule && (
            <Link to={routes.disbursement.schedule} className="btn btn-secondary">Reschedule</Link>
          )}
          {['pending', 'scheduled'].includes(disb.status) && (
            <button onClick={handleCancel} className="btn btn-danger">Cancel</button>
          )}
        </div>
      </div>

      <StaggeredList className="grid grid-2" stagger={70}>
        <div className="card">
          <div className="card-header">
            <h3>Details</h3>
            <span className={`badge badge-${statusColors[disb.status] || 'secondary'}`}>
              {disb.status}
            </span>
          </div>
          <div className="card-body">
            <dl className="detail-list">
              <dt>Contribution</dt>
              <dd>{disb.contributionTitle || 'N/A'}</dd>
              <dt>Recipient</dt>
              <dd>{disb.recipientName}</dd>
              <dt>Account</dt>
              <dd>{disb.recipientAccount}</dd>
              <dt>Amount</dt>
              <dd>{formatCurrency(disb.amount, disb.currency)}</dd>
              <dt>Scheduled Date</dt>
              <dd>{disb.scheduledDate ? formatDate(disb.scheduledDate) : '—'}</dd>
              <dt>Processed Date</dt>
              <dd>{disb.processedDate ? formatDate(disb.processedDate) : '—'}</dd>
              <dt>Retry Count</dt>
              <dd>{disb.retryCount || 0}</dd>
              {disb.failureReason && (
                <>
                  <dt>Failure Reason</dt>
                  <dd className="text-danger">{disb.failureReason}</dd>
                </>
              )}
            </dl>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>History</h3>
          </div>
          <div className="card-body">
            <div className="timeline">
              {history.map((event, index) => (
                <div key={event.id || index} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="timeline-action">{event.action}</span>
                      <span className="timeline-date">{formatDate(event.createdAt)}</span>
                    </div>
                    <p className="timeline-user">By {event.user}</p>
                    {event.notes && <p className="timeline-notes">{event.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </StaggeredList>
    </div>
    </SlideUp>
  );
}

export default DisbursementDetailPage;

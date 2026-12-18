// Disbursement Detail Page
// Mirrors backend disbursement detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function DisbursementDetailPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const navigate = useNavigate();
  const [disb, setDisb] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const canProcess = hasPermission('disb:process');
  const canSchedule = hasPermission('disb:schedule');

  useEffect(() => {
    loadDisbursement();
  }, [id]);

  const loadDisbursement = async () => {
    setLoading(true);
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // const response = await disbursementService.getById(id);
      // setDisb(response.data || response);
      // const hist = await disbursementService.getHistory(id);
      // setHistory(hist.data || hist);
      setDisb(null); // Placeholder
    } catch (err) {
      console.error('Failed to load disbursement:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async () => {
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // await disbursementService.process(id);
      loadDisbursement();
    } catch (err) {
      alert(err.message || 'Process failed');
    }
  };

  const handleCancel = async () => {
    const reason = prompt('Reason for cancellation:');
    if (!reason) return;
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // await disbursementService.cancel(id, reason);
      loadDisbursement();
    } catch (err) {
      alert(err.message || 'Cancel failed');
    }
  };

  if (loading) return <div className="page-loading">Loading...</div>;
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

      <div className="grid grid-2">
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
      </div>
    </div>
  );
}

export default DisbursementDetailPage;
// Disbursement Schedule Page
// Mirrors backend disbursement schedule route (GET /api/disbursements/upcoming)

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useApi } from '../../hooks/useApi';
import { routes } from '../../routes';
import { formatDate, formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import apiClient from '../../services/api';
import { SlideUp, ScaleIn } from '../../components/animations';

export function DisbursementSchedulePage() {
  const { currentOrganisation } = useOrganisationContext();
  const [view, setView] = useState('list'); // list, calendar

  const { data, loading, error, refetch } = useApi(
    () => {
      if (!currentOrganisation?.id) return Promise.resolve({ data: [] });
      return apiClient.get('/disbursements/upcoming');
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

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page disbursement-schedule-page">
      <div className="page-header">
        <Link to={routes.disbursement.list} className="back-link">← Back</Link>
        <div>
          <h1>Disbursement Schedule</h1>
          <p>View and manage scheduled disbursements</p>
        </div>
        <div className="page-actions">
          <div className="btn-group">
            <button
              className={view === 'list' ? 'btn btn-primary' : 'btn btn-outline'}
              onClick={() => setView('list')}
            >
              List View
            </button>
            <button
              className={view === 'calendar' ? 'btn btn-primary' : 'btn btn-outline'}
              onClick={() => setView('calendar')}
            >
              Calendar View
            </button>
          </div>
        </div>
      </div>

      {view === 'list' && (
        <ScaleIn duration={400} delay={50}>
          <div className="card">
            <div className="card-body">
            {error ? (
              <DataError onRetry={refetch} />
            ) : loading ? (
              <div className="loading">Loading schedule...</div>
            ) : schedule.length === 0 ? (
              <div className="empty-state">
                <p>No scheduled disbursements</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Reference</th>
                      <th>Recipient</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((disb, index) => (
                      <tr key={disb.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                        <td>{formatDate(disb.scheduledDate)}</td>
                        <td>{disb.reference}</td>
                        <td>{disb.recipientName}</td>
                        <td>{formatCurrency(disb.amount, disb.currency)}</td>
                        <td>
                          <span className={`badge badge-${statusColors[disb.status] || 'secondary'}`}>
                            {disb.status}
                          </span>
                        </td>
                        <td>
                          <Link to={routes.disbursement.detail(disb.id)} className="btn btn-sm btn-outline">View</Link>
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
          <div className="card">
            <div className="card-body">
            {error ? (
              <DataError onRetry={refetch} />
            ) : loading ? (
              <div className="loading">Loading calendar...</div>
            ) : (
              <div className="calendar-view">
                {Object.entries(scheduleByDate)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([date, disbursements]) => (
                    <div key={date} className="calendar-day">
                      <div className="calendar-day-header">
                        <h4>{formatDate(date)}</h4>
                        <span className="badge badge-primary">{disbursements.length} disbursement(s)</span>
                      </div>
                      <div className="calendar-day-items">
                        {disbursements.map(disb => (
                          <Link key={disb.id} to={routes.disbursement.detail(disb.id)} className="calendar-item">
                            <span className="calendar-item-ref">{disb.reference}</span>
                            <span className="calendar-item-amount">{formatCurrency(disb.amount, disb.currency)}</span>
                            <span className={`badge badge-${statusColors[disb.status] || 'secondary'}`}>
                              {disb.status}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                {Object.keys(scheduleByDate).length === 0 && (
                  <div className="empty-state">
                    <p>No scheduled disbursements</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        </ScaleIn>
      )}
    </div>
    </SlideUp>
  );
}

export default DisbursementSchedulePage;

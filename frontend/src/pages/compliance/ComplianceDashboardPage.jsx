// Compliance Dashboard Page
// Mirrors backend compliance dashboard route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function ComplianceDashboardPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const canManage = hasPermission('compliance:manage');

  useEffect(() => {
    loadDashboard();
  }, [currentOrganisation?.id]);

  const loadDashboard = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { complianceService } = await import('../../services/compliance/compliance.service');
      // const response = await complianceService.getDashboard({ orgId: currentOrganisation.id });
      // setDashboard(response.data || response);
      setDashboard({
        totalRecords: 0,
        compliant: 0,
        nonCompliant: 0,
        pendingReview: 0,
        requiresAction: 0,
        recentFindings: [],
        upcomingReviews: [],
      }); // Placeholder
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="page-loading">Loading dashboard...</div>;

  return (
    <div className="page compliance-dashboard-page">
      <div className="page-header">
        <h1>Compliance Dashboard</h1>
        <p>Overview of compliance status</p>
      </div>

      <div className="grid grid-4">
        <div className="card stat-card success">
          <div className="stat-icon">✓</div>
          <div className="stat-value">{dashboard?.compliant || 0}</div>
          <div className="stat-label">Compliant</div>
        </div>
        <div className="card stat-card danger">
          <div className="stat-icon">✗</div>
          <div className="stat-value">{dashboard?.nonCompliant || 0}</div>
          <div className="stat-label">Non-Compliant</div>
        </div>
        <div className="card stat-card warning">
          <div className="stat-icon">⏳</div>
          <div className="stat-value">{dashboard?.pendingReview || 0}</div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="card stat-card info">
          <div className="stat-icon">⚠</div>
          <div className="stat-value">{dashboard?.requiresAction || 0}</div>
          <div className="stat-label">Requires Action</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Recent Findings</h3>
            <Link to={routes.compliance.reports} className="btn btn-sm btn-outline">View All</Link>
          </div>
          <div className="card-body">
            {dashboard?.recentFindings?.length > 0 ? (
              <ul className="findings-list">
                {dashboard.recentFindings.map((finding, index) => (
                  <li key={index} className="finding-item">
                    <span className="finding-severity">{finding.severity}</span>
                    <span className="finding-text">{finding.description}</span>
                    <span className="finding-entity">{finding.entityType} #{finding.entityId}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">No recent findings</p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Upcoming Reviews</h3>
            <Link to={routes.compliance.list} className="btn btn-sm btn-outline">View All</Link>
          </div>
          <div className="card-body">
            {dashboard?.upcomingReviews?.length > 0 ? (
              <ul className="reviews-list">
                {dashboard.upcomingReviews.map((review, index) => (
                  <li key={index} className="review-item">
                    <span className="review-entity">{review.entityType} #{review.entityId}</span>
                    <span className="review-date">{review.dueDate}</span>
                    <span className="review-status">{review.status}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">No upcoming reviews</p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Quick Actions</h3>
        </div>
        <div className="card-body">
          <div className="quick-actions">
            <Link to={routes.compliance.reports} className="action-btn">
              <span className="action-icon">📊</span>
              <span>Generate Report</span>
            </Link>
            <Link to={routes.compliance.audit} className="action-btn">
              <span className="action-icon">📋</span>
              <span>Audit Trail</span>
            </Link>
            <button className="action-btn" onClick={loadDashboard}>
              <span className="action-icon">🔄</span>
              <span>Refresh Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComplianceDashboardPage;
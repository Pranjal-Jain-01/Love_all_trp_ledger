// Compliance Dashboard Page
// Mirrors backend compliance dashboard route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatCurrency } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { complianceService } from '../../services';
import { SlideUp, ScaleIn } from '../../components/animations';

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
      const response = await complianceService.getDashboard({ orgId: currentOrganisation.id });
      setDashboard(response.data || response);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-on-surface-variant">Loading dashboard...</div>
    </div>
  );

  const statCard = ({ icon, value, label, color }) => {
    const variants = {
      success: 'bg-success-container text-success border border-success/20',
      danger: 'bg-error/10 text-error border border-error/20',
      warning: 'bg-warning/10 text-warning border border-warning/20',
      info: 'bg-info-container text-info border border-info/20',
    };
    return (
      <div className={`rounded-md border p-gutter-md bg-surface-container-lowest ${variants[color] || variants.info}`}>
        <div className="font-label text-label-md text-umber mb-gutter-xs">{icon}</div>
        <div className="font-body text-body-lg text-umber font-semibold">{value}</div>
        <div className="font-body text-body-sm text-on-surface-variant">{label}</div>
      </div>
    );
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Compliance Dashboard</h1>
            <p className="font-body text-body-sm text-on-surface-variant">Overview of compliance status</p>
          </div>

          <div className="p-gutter-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              {statCard({
                icon: '✓',
                value: dashboard?.compliant || 0,
                label: 'Compliant',
                color: 'success',
              })}
              {statCard({
                icon: '✗',
                value: dashboard?.nonCompliant || 0,
                label: 'Non-Compliant',
                color: 'danger',
              })}
              {statCard({
                icon: '⏳',
                value: dashboard?.pendingReview || 0,
                label: 'Pending Review',
                color: 'warning',
              })}
              {statCard({
                icon: '⚠',
                value: dashboard?.requiresAction || 0,
                label: 'Requires Action',
                color: 'info',
              })}
            </div>

            <div className="mt-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                  <h3 className="font-label text-label-md text-umber">Recent Findings</h3>
                  <Link
                    to={routes.compliance.reports}
                    className="inline-flex items-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">list</span>
                    View All
                  </Link>
                </div>
                <div className="p-gutter-lg">
                  {dashboard?.recentFindings?.length > 0 ? (
                    <ul className="space-y-gutter-sm">
                      {dashboard.recentFindings.map((finding, index) => (
                        <li key={index} className="flex items-start gap-gutter-sm p-gutter-sm rounded-md bg-surface-container-low/50">
                          <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[10px] border ${finding.severity === 'high' ? 'bg-error/10 text-error border border-error/20' : finding.severity === 'medium' ? 'bg-warning/10 text-warning border border-warning/20' : 'bg-info-container text-info border border-info/20'}`}>
                            {finding.severity}
                          </span>
                          <div className="flex-1">
                            <p className="font-body text-body-sm text-on-surface">{finding.description}</p>
                            <p className="font-mono text-xs text-on-surface-variant">{finding.entityType} #{finding.entityId}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant text-center py-gutter-lg">No recent findings</p>
                  )}
                </div>
              </div>

              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                  <h3 className="font-label text-label-md text-umber">Upcoming Reviews</h3>
                  <Link
                    to={routes.compliance.list}
                    className="inline-flex items-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">list</span>
                    View All
                  </Link>
                </div>
                <div className="p-gutter-lg">
                  {dashboard?.upcomingReviews?.length > 0 ? (
                    <ul className="space-y-gutter-sm">
                      {dashboard.upcomingReviews.map((review, index) => (
                        <li key={index} className="flex justify-between items-start gap-gutter-sm p-gutter-sm rounded-md bg-surface-container-low/50">
                          <div>
                            <p className="font-body text-body-sm text-on-surface">{review.entityType} #{review.entityId}</p>
                            <p className="font-mono text-xs text-on-surface-variant">{review.dueDate}</p>
                          </div>
                          <span className="font-mono text-xs text-on-surface-variant">{review.status}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant text-center py-gutter-lg">No upcoming reviews</p>
                  )}
                </div>
              </div>
            </div>

            <ScaleIn duration={400} delay={50}>
              <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60">
                  <h3 className="font-label text-label-md text-umber">Quick Actions</h3>
                </div>
                <div className="p-gutter-lg grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <Link
                    to={routes.compliance.reports}
                    className="flex flex-col items-center gap-gutter-xs rounded-md border border-outline-variant/60 bg-surface-container-low p-gutter-md hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="text-[24px] text-umber" aria-hidden="true">📊</span>
                    <span className="font-body text-body-sm text-umber">Generate Report</span>
                  </Link>
                  <Link
                    to={routes.compliance.audit}
                    className="flex flex-col items-center gap-gutter-xs rounded-md border border-outline-variant/60 bg-surface-container-low p-gutter-md hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="text-[24px] text-umber" aria-hidden="true">📋</span>
                    <span className="font-body text-body-sm text-umber">Audit Trail</span>
                  </Link>
                  <button
                    onClick={loadDashboard}
                    className="flex flex-col items-center gap-gutter-xs rounded-md border border-outline-variant/60 bg-surface-container-low p-gutter-md hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="text-[24px] text-umber" aria-hidden="true">🔄</span>
                    <span className="font-body text-body-sm text-umber">Refresh Dashboard</span>
                  </button>
                </div>
              </div>
            </ScaleIn>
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

export default ComplianceDashboardPage;

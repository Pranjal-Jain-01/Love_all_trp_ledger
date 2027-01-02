// Activity List Page
// Mirrors backend activity list route
// Loads activities from the backend (GET /api/activities) via the activity service.

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { activityService } from '../../services/activity/activity.service';
import DataError from '../../components/common/DataError';
import { SlideUp, StaggeredList } from '../../components/animations';
import { TableSkeleton } from '@/components/skeletons';

export function ActivityListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const canCreate = hasPermission('activity:create');

  // Fetch activities from the backend, scoped to the signed-in user's organisation.
  const {
    data: activitiesResponse,
    loading,
    error,
    refetch,
  } = useApi(
    () => activityService.list(),
    [currentOrganisation?.id],
    { immediate: !!currentOrganisation?.id }
  );

  const activities = activitiesResponse?.data ?? [];

  const filtered = activities.filter(a =>
    a.description?.toLowerCase().includes(search.toLowerCase()) &&
    (!typeFilter || a.type === typeFilter)
  );

  const typeLabels = {
    login: 'Login',
    logout: 'Logout',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
    view: 'View',
    download: 'Download',
    upload: 'Upload',
    share: 'Share',
    approve: 'Approve',
    reject: 'Reject',
    submit: 'Submit',
    assign: 'Assign',
    unassign: 'Unassign',
    verify: 'Verify',
    process: 'Process',
    export: 'Export',
    import: 'Import',
  };

  const typeVariant = (type) => {
    switch (type) {
      case 'login': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'logout': return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
      case 'create': return 'bg-primary-container border border-primary/30 text-on-primary-container';
      case 'update': return 'bg-primary-container border border-primary/30 text-on-primary-container';
      case 'delete': return 'bg-error/10 text-error border border-error/20';
      case 'approve': return 'bg-success/10 text-success border border-success/20';
      case 'reject': return 'bg-error/10 text-error border border-error/20';
      case 'verify': return 'bg-success/10 text-success border border-success/20';
      case 'process': return 'bg-warning/10 text-warning border border-warning/20';
      case 'export': return 'bg-info-container text-info border border-info/20';
      default: return 'bg-surface-container-low border border-outline-variant/60 text-secondary';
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
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Activity Log</h1>
                <p className="font-body text-body-sm text-on-surface-variant">View system activity</p>
              </div>
              {canCreate && (
                <Link
                  to={routes.activity.log}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">add</span>
                  Log Activity
                </Link>
              )}
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center gap-gutter-md">
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={inputClasses()}
                />
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className={inputClasses()}
                >
                  <option value="">All Types</option>
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="p-gutter-lg">
                {error ? (
                  <DataError onRetry={refetch} />
                ) : loading ? (
                  <TableSkeleton rowCount={4} />
                ) : filtered.length === 0 ? (
                  <div className="py-gutter-lg text-center">
                    <p className="font-body text-body-sm text-on-surface-variant">No activities found</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant">
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Type</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Description</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">User</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Entity</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                          <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">IP Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((activity, i) => (
                          <tr key={activity.id} className="animate-slide-up border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150" style={{ animationDelay: `${i * 60}ms` }}>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${typeVariant(activity.type)}`}>
                                {typeLabels[activity.type] || activity.type}
                              </span>
                            </td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{activity.description}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{activity.userName || activity.userId}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{activity.entityType} #{activity.entityId}</td>
                            <td className="p-gutter-sm font-body text-body-sm text-on-surface">{formatDate(activity.createdAt)}</td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{activity.ipAddress}</td>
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

export default ActivityListPage;

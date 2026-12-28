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
import { SlideUp, Skeleton, StaggeredList } from '../../components/animations';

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

  return (
    <div className="page activity-list-page">
      <SlideUp duration={500} delay={60}>
        <div className="page-header">
        <div>
          <h1>Activity Log</h1>
          <p>View system activity</p>
        </div>
        {canCreate && (
          <Link to={routes.activity.log} className="btn btn-primary">
            Log Activity
          </Link>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search activities..."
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
          {error ? (
            <DataError onRetry={refetch} />
          ) : loading ? (
            <div className="loading"><Skeleton width="220px" height="16px" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No activities found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Description</th>
                    <th>User</th>
                    <th>Entity</th>
                    <th>Date</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((activity, i) => (
                    <tr
                      key={activity.id}
                      className="animate-slide-up"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <td>
                        <span className="badge badge-info">{typeLabels[activity.type] || activity.type}</span>
                      </td>
                      <td>{activity.description}</td>
                      <td>{activity.userName || activity.userId}</td>
                      <td>{activity.entityType} #{activity.entityId}</td>
                      <td>{formatDate(activity.createdAt)}</td>
                      <td>{activity.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      </SlideUp>
    </div>
  );
}

export default ActivityListPage;

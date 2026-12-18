// Activity List Page
// Mirrors backend activity list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function ActivityListPage() {
  const { currentOrganisation } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const canCreate = hasPermission('activity:create');

  useEffect(() => {
    loadActivities();
  }, [currentOrganisation?.id]);

  const loadActivities = async () => {
    if (!currentOrganisation?.id) return;
    setLoading(true);
    try {
      // const { activityService } = await import('../../services/activity/activity.service');
      // const response = await activityService.list({ orgId: currentOrganisation.id });
      // setActivities(response.data || response);
      setActivities([]); // Placeholder
    } catch (err) {
      console.error('Failed to load activities:', err);
    } finally {
      setLoading(false);
    }
  };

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
          {loading ? (
            <div className="loading">Loading activities...</div>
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
                  {filtered.map(activity => (
                    <tr key={activity.id}>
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
    </div>
  );
}

export default ActivityListPage;
// Admin Organisations Page
// Mirrors backend admin organisations route

import { useState, useEffect } from 'react';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function AdminOrganisationsPage() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadOrganisations();
  }, []);

  const loadOrganisations = async () => {
    setLoading(true);
    try {
      // Admin API call to fetch all organisations
      setOrgs([]); // Placeholder
    } catch (err) {
      console.error('Failed to load organisations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = orgs.filter(o =>
    o.name?.toLowerCase().includes(search.toLowerCase()) &&
    (!statusFilter || (o.isActive ? 'active' : 'inactive') === statusFilter)
  );

  return (
    <div className="page admin-organisations-page">
      <div className="page-header">
        <h1>Organisation Management</h1>
        <p>Manage all organisations in the system</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search organisations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading organisations...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No organisations found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Owner</th>
                    <th>Members</th>
                    <th>Programmes</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(org => (
                    <tr key={org.id}>
                      <td>
                        <Link to={`/admin/organisations/${org.id}`}>
                          {org.name}
                        </Link>
                      </td>
                      <td>{org.ownerName}</td>
                      <td>{org.memberCount || 0}</td>
                      <td>{org.programmeCount || 0}</td>
                      <td>
                        <span className={`badge badge-${org.isActive ? 'success' : 'secondary'}`}>
                          {org.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{formatDate(org.createdAt)}</td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/organisations/${org.id}`} className="btn btn-sm btn-outline">View</Link>
                          <button className="btn btn-sm btn-outline">Edit</button>
                          <button className="btn btn-sm btn-outline danger">
                            {org.isActive ? 'Suspend' : 'Activate'}
                          </button>
                        </div>
                      </td>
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

export default AdminOrganisationsPage;
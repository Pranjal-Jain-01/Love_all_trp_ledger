// Admin Users Page
// Mirrors backend admin users route

import { useState, useEffect } from 'react';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      // Admin API call to fetch users
      setUsers([]); // Placeholder
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = users.filter(u =>
    (u.name || u.email)?.toLowerCase().includes(search.toLowerCase()) &&
    (!roleFilter || u.role === roleFilter) &&
    (!statusFilter || (u.isActive ? 'active' : 'inactive') === statusFilter)
  );

  const roles = [...new Set(users.map(u => u.role))];

  return (
    <div className="page admin-users-page">
      <div className="page-header">
        <h1>User Management</h1>
        <p>Manage system users</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="filters">
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="form-select">
              <option value="">All Roles</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select">
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="card-body">
          {loading ? (
            <div className="loading">Loading users...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <p>No users found</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Organisations</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(user => (
                    <tr key={user.id}>
                      <td>
                        <div className="user-cell">
                          <span className="avatar">{user.firstName?.charAt(0)}{user.lastName?.charAt(0)}</span>
                          <span>{user.firstName} {user.lastName}</span>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`badge badge-${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{user.organisationCount || 0}</td>
                      <td>
                        <span className={`badge badge-${user.isActive ? 'success' : 'secondary'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>{user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/users/${user.id}`} className="btn btn-sm btn-outline">View</Link>
                          <button className="btn btn-sm btn-outline">Edit</button>
                          <button className="btn btn-sm btn-outline danger">
                            {user.isActive ? 'Deactivate' : 'Activate'}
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

function getRoleColor(role) {
  switch (role) {
    case 'superadmin': return 'danger';
    case 'admin': return 'warning';
    case 'manager': return 'info';
    default: return 'secondary';
  }
}

export default AdminUsersPage;
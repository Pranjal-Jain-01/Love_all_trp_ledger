// Organisation List Page
// Mirrors backend organisation list route

import { useState, useEffect } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, Skeleton } from '../../components/animations';

export function OrganisationListPage() {
  const { organisations, currentOrganisation, switchOrganisation, loading, refreshOrganisations } = useOrganisationContext();
  const { hasPermission } = useRole();
  const [search, setSearch] = useState('');

  const canCreate = hasPermission('org:create');
  const filteredOrgs = organisations.filter(org =>
    org.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSwitch = (orgId) => {
    switchOrganisation(orgId);
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page organisation-list-page">
      <div className="page-header">
        <div>
          <h1>Organisations</h1>
          <p>Manage your organisations</p>
        </div>
        {canCreate && (
          <Link to={routes.organisation.create} className="btn btn-primary">
            Create Organisation
          </Link>
        )}
      </div>

      <div className="page-content">
        <div className="card">
          <div className="card-header">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search organisations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          <div className="card-body">
            {loading ? (
              <div className="loading"><Skeleton width="48px" height="48px" radius="full" /> Loading organisations...</div>
            ) : filteredOrgs.length === 0 ? (
              <div className="empty-state">
                <p>No organisations found</p>
                {canCreate && (
                  <Link to={routes.organisation.create} className="btn btn-primary">
                    Create Your First Organisation
                  </Link>
                )}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Members</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrgs.map((org, i) => {
                      const rowClass = `animate-slide-up${currentOrganisation?.id === org.id ? ' current' : ''}`;
                      return (
                        <tr key={org.id} className={rowClass} style={{ animationDelay: `${i * 50}ms` }}>
                        <td>
                          <div className="org-name-cell">
                            <span className="org-avatar">{org.name?.charAt(0)?.toUpperCase()}</span>
                            <span>{org.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge-${getRoleColor(org.userRole)}`}>
                            {org.userRole}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${org.isActive ? 'success' : 'secondary'}`}>
                            {org.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>{org.memberCount || 0}</td>
                        <td>{formatDate(org.createdAt)}</td>
                        <td>
                          <div className="action-buttons">
                            {currentOrganisation?.id !== org.id && (
                              <button
                                onClick={() => handleSwitch(org.id)}
                                className="btn btn-sm btn-outline"
                              >
                                Switch
                              </button>
                            )}
                            <Link to={routes.organisation.detail(org.id)} className="btn btn-sm btn-outline">
                              View
                            </Link>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

function getRoleColor(role) {
  switch (role) {
    case 'owner': return 'warning';
    case 'admin': return 'danger';
    case 'manager': return 'info';
    default: return 'secondary';
  }
}

export default OrganisationListPage;
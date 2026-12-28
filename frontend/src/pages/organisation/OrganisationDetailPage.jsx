// Organisation Detail Page
// Mirrors backend organisation detail route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, Skeleton, ScaleIn } from '../../components/animations';

export function OrganisationDetailPage() {
  const { id } = useParams();
  const { currentOrganisation, organisations, loading: orgLoading, refreshOrganisations } = useOrganisationContext();
  const { hasOrgPermission } = useRole();
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const canManageMembers = hasOrgPermission(id, 'org:manage_members');
  const canManageSettings = hasOrgPermission(id, 'org:manage_settings');

  useEffect(() => {
    const loadOrg = async () => {
      // Find org in context
      const found = organisations.find(o => o.id === id);
      if (found) {
        setOrg(found);
      }
      setLoading(false);
    };
    loadOrg();
  }, [id, organisations]);

  const handleSwitch = () => {
    // Switch to this organisation
    // This would be handled by the context
  };

  if (loading) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="page-loading"><Skeleton width="48px" height="48px" radius="full" /> Loading...</div>
      </ScaleIn>
    );
  }

  if (!org) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="page-error">
          <h2>Organisation not found</h2>
          <Link to={routes.organisation.list} className="btn btn-primary">
            Back to Organisations
          </Link>
        </div>
      </ScaleIn>
    );
  }

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page organisation-detail-page">
      <div className="page-header">
        <StaggeredList stagger={90}>
          <div>
            <Link to={routes.organisation.list} className="back-link">← Back</Link>
            <h1>{org.name}</h1>
            <p>{org.description || 'No description'}</p>
          </div>
          <div className="page-actions">
            {canManageSettings && (
              <Link to={routes.organisation.edit(id)} className="btn btn-secondary">
                Edit Organisation
              </Link>
            )}
            <Link to={routes.organisation.members(id)} className="btn btn-primary">
              Manage Members
            </Link>
          </div>
        </StaggeredList>
      </div>

      <div className="tabs">
        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={activeTab === 'members' ? 'active' : ''}
          onClick={() => setActiveTab('members')}
        >
          Members
        </button>
        {canManageSettings && (
          <button
            className={activeTab === 'settings' ? 'active' : ''}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        )}
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="grid grid-3">
            <StaggeredList stagger={70}>
              <div className="card stat-card">
                <div className="stat-value">{org.memberCount || 0}</div>
                <div className="stat-label">Members</div>
              </div>
              <div className="card stat-card">
                <div className="stat-value">{org.documentCount || 0}</div>
                <div className="stat-label">Documents</div>
              </div>
              <div className="card stat-card">
                <div className="stat-value">{org.programmeCount || 0}</div>
                <div className="stat-label">Programmes</div>
              </div>
            </StaggeredList>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="card">
            <div className="card-header">
              <h3>Members</h3>
              {canManageMembers && (
                <Link to={`${routes.organisation.members(id)}/invite`} className="btn btn-sm btn-primary">
                  Invite Member
                </Link>
              )}
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {org.members?.map((member, index) => (
                    <tr key={member.id} className="animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                      <td>
                        <div className="member-cell">
                          <span className="avatar">{member.firstName?.charAt(0)}{member.lastName?.charAt(0)}</span>
                          <div>
                            <span className="member-name">{member.firstName} {member.lastName}</span>
                            <span className="member-email">{member.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${getRoleColor(member.role)}`}>
                          {member.role}
                        </span>
                      </td>
                      <td>{formatDate(member.joinedAt)}</td>
                      <td>
                        <span className={`badge badge-${member.isActive ? 'success' : 'secondary'}`}>
                          {member.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        {canManageMembers && (
                          <div className="action-buttons">
                            <button className="btn btn-sm btn-outline">Edit Role</button>
                            <button className="btn btn-sm btn-outline danger">Remove</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && canManageSettings && (
          <div className="card">
            <div className="card-header">
              <h3>Organisation Settings</h3>
            </div>
            <form className="settings-form">
              <div className="form-group">
                <label>Organisation Name</label>
                <input type="text" defaultValue={org.name} className="form-control" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea defaultValue={org.description} className="form-control" rows={3} />
              </div>
              <div className="form-group">
                <label>Website</label>
                <input type="url" defaultValue={org.website} className="form-control" />
              </div>
              <button type="submit" className="btn btn-primary">Save Settings</button>
            </form>
          </div>
        )}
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

export default OrganisationDetailPage;
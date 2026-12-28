// Organisation Members Page
// Mirrors backend organisation members route

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, Skeleton, ScaleIn } from '../../components/animations';

export function OrganisationMembersPage() {
  const { id } = useParams();
  const { organisations } = useOrganisationContext();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'member' });
  const [inviteErrors, setInviteErrors] = useState({});
  const [inviteError, setInviteError] = useState('');

  const org = organisations.find(o => o.id === id);

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError('');

    const validation = validateForm(inviteData, {
      email: [required, email],
      role: [required],
    });

    if (!validation.isValid) {
      setInviteErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      // Call invite API
      // await organisationService.inviteUser(id, inviteData.email, inviteData.role);
      setShowInvite(false);
      setInviteData({ email: '', role: 'member' });
      // Refresh members
    } catch (err) {
      setInviteError(err.message || 'Invitation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page organisation-members-page">
      <div className="page-header">
        <Link to={routes.organisation.detail(id)} className="back-link">← Back</Link>
        <h1>Members</h1>
        <p>Manage organisation members</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Current Members</h3>
          <button
            onClick={() => setShowInvite(true)}
            className="btn btn-primary"
            disabled={loading}
          >
            Invite Member
          </button>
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
              {org?.members?.map((member, i) => (
                <tr key={member.id} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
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
                  <td>{member.joinedAt}</td>
                  <td>
                    <span className={`badge badge-${member.isActive ? 'success' : 'secondary'}`}>
                      {member.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn btn-sm btn-outline">Change Role</button>
                      <button className="btn btn-sm btn-outline danger">Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showInvite && (
        <div className="modal-overlay" onClick={() => setShowInvite(false)}>
          <ScaleIn duration={300} delay={50}>
            <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Invite Member</h3>
              <button onClick={() => setShowInvite(false)} className="modal-close">×</button>
            </div>
            <form onSubmit={handleInvite}>
              <div className="modal-body">
                {inviteError && <div className="alert alert-error">{inviteError}</div>}
                <div className="form-group">
                  <label htmlFor="inviteEmail">Email *</label>
                  <input
                    type="email"
                    id="inviteEmail"
                    name="email"
                    value={inviteData.email}
                    onChange={e => setInviteData(prev => ({ ...prev, email: e.target.value }))}
                    className={inviteErrors.email ? 'error' : ''}
                    placeholder="member@example.com"
                  />
                  {inviteErrors.email && <span className="error-message">{inviteErrors.email}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="inviteRole">Role *</label>
                  <select
                    id="inviteRole"
                    name="role"
                    value={inviteData.role}
                    onChange={e => setInviteData(prev => ({ ...prev, role: e.target.value }))}
                    className={inviteErrors.role ? 'error' : ''}
                  >
                    <option value="member">Member</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                  {inviteErrors.role && <span className="error-message">{inviteErrors.role}</span>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowInvite(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </div>
          </ScaleIn>
        </div>
      )}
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

export default OrganisationMembersPage;
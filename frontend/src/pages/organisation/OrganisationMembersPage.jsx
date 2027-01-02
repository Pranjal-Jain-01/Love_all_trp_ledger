// Organisation Members Page
// Mirrors backend organisation members route

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { organisationService } from '../../services';

export function OrganisationMembersPage() {
  const { id } = useParams();
  const { organisations, refreshOrganisations } = useOrganisationContext();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'member' });
  const [inviteErrors, setInviteErrors] = useState({});
  const [inviteError, setInviteError] = useState('');
  const [inviteInFlight, setInviteInFlight] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [removeInFlight, setRemoveInFlight] = useState(false);
  const [removeSuccess, setRemoveSuccess] = useState('');
  const [removeError, setRemoveError] = useState('');
  const [editingRole, setEditingRole] = useState(null);

  const org = organisations.find(o => o.id === id);

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');

    const validation = validateForm(inviteData, {
      email: [required, email],
      role: [required],
    });

    if (!validation.isValid) {
      setInviteErrors(validation.errors);
      return;
    }

    // Prevent duplicate submissions while an invitation is in flight
    if (inviteInFlight) return;

    setInviteInFlight(true);
    setLoading(true);
    try {
      await organisationService.inviteUser(id, inviteData.email, inviteData.role);
      setInviteSuccess('Invitation sent successfully.');
      setInviteData({ email: '', role: 'member' });
      setInviteErrors({});
      setShowInvite(false);
      await refreshOrganisations();
    } catch (err) {
      setInviteError(err.message || 'Invitation failed');
    } finally {
      setInviteInFlight(false);
      setLoading(false);
    }
  };

  const handleChangeRole = async (member, newRole) => {
    if (newRole === member.role) return;
    if (!window.confirm(`Change role for ${member.firstName} ${member.lastName} to "${newRole}"?`)) return;
    setLoading(true);
    try {
      await organisationService.updateMember(id, member.id, { role: newRole });
      setRemoveSuccess(`Role updated to ${newRole}.`);
      await refreshOrganisations();
    } catch (err) {
      setRemoveError(err.message || 'Failed to change role');
    } finally {
      setLoading(false);
      setEditingRole(null);
    }
  };

  const handleRemoveMember = async (member) => {
    if (!window.confirm(`Remove ${member.firstName} ${member.lastName} from this organisation? This cannot be undone.`)) return;
    setRemoveInFlight(true);
    setLoading(true);
    setRemoveError('');
    try {
      await organisationService.removeMember(id, member.id);
      setRemoveSuccess('Member removed.');
      await refreshOrganisations();
    } catch (err) {
      setRemoveError(err.message || 'Remove failed');
    } finally {
      setRemoveInFlight(false);
      setLoading(false);
    }
  };

  const roleVariant = (role) => {
    switch (role) {
      case 'owner':
        return 'bg-warning/10 text-warning border border-warning/20';
      case 'admin':
        return 'bg-error/10 text-error border border-error/20';
      case 'manager':
        return 'bg-info-container text-info border border-info/20';
      default:
        return 'bg-surface-container-low text-on-surface-variant border border-outline-variant';
    }
  };

  const statusVariant = (isActive) =>
    isActive ? 'bg-success/10 text-success border border-success/20' : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/60';

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     ${inviteErrors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant focus:border-primary'}
     focus:outline-none focus-visible:ring-2 focus-visible:ring-${inviteErrors[errorKey] ? 'error/30' : 'primary/20'}
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.organisation.detail(id)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Members</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage organisation members</p>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {inviteSuccess && (
              <div className="mb-gutter-md p-gutter-md rounded-md bg-success-container border border-success/30 text-on-success-container">
                {inviteSuccess}
              </div>
            )}
            {inviteError && (
              <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container" role="alert" aria-live="polite">
                {inviteError}
              </div>
            )}
            {removeSuccess && (
              <div className="mb-gutter-md p-gutter-md rounded-md bg-success-container border border-success/30 text-on-success-container">
                {removeSuccess}
              </div>
            )}
            {removeError && (
              <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container" role="alert" aria-live="polite">
                {removeError}
              </div>
            )}

            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                <h3 className="font-label text-label-md text-umber">Current Members</h3>
                <button
                  onClick={() => setShowInvite(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  disabled={loading}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">person_add</span>
                  Invite Member
                </button>
              </div>

              <div className="p-gutter-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant">
                        <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Member</th>
                        <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Role</th>
                        <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Joined</th>
                        <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                        <th className="pb-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {org?.members?.map((member, i) => (
                        <tr key={member.id} className="border-b border-outline-variant/60 hover:bg-surface-container-low/30 transition-colors duration-150">
                          <td className="p-gutter-sm font-body text-body-sm text-on-surface">
                            <div className="flex items-center gap-gutter-sm">
                              <span className="flex items-center justify-center w-6 h-6 rounded-md bg-surface-container-low text-umber font-mono text-[11px] font-semibold">
                                {member.firstName?.charAt(0)}{member.lastName?.charAt(0)}
                              </span>
                              <div>
                                <p className="font-body text-body-sm text-umber font-semibold">{member.firstName} {member.lastName}</p>
                                <p className="font-mono text-xs text-on-surface-variant">{member.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-gutter-sm">
                            {editingRole && editingRole.memberId === member.id ? (
                              <select
                                value={editingRole.role}
                                onChange={(e) => setEditingRole({ ...editingRole, role: e.target.value })}
                                className={inputClasses('role')}
                              >
                                <option value="member">Member</option>
                                <option value="manager">Manager</option>
                                <option value="admin">Admin</option>
                              </select>
                            ) : (
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${roleVariant(member.role)}`}>
                                {member.role}
                              </span>
                            )}
                          </td>
                          <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{member.joinedAt}</td>
                          <td className="p-gutter-sm">
                            <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(member.isActive)}`}>
                              {member.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="p-gutter-sm text-right">
                            {editingRole && editingRole.memberId === member.id ? (
                              <>
                                <button
                                  onClick={() => handleChangeRole(member, editingRole.role)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-success text-on-success font-label text-label-xs px-2 py-1 hover:bg-success/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">save</span>
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingRole(null)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">close</span>
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => setEditingRole({ memberId: member.id, role: member.role })}
                                  className="inline-flex items-center justify-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">edit</span>
                                  Change Role
                                </button>
                                <button
                                  onClick={() => handleRemoveMember(member)}
                                  className="inline-flex items-center justify-center gap-1 rounded-md bg-error text-on-error font-label text-label-xs px-2 py-1 hover:bg-error/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
                                >
                                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">remove</span>
                                  Remove
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </CardShell>
      </div>

      {showInvite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-gutter-md" onClick={() => setShowInvite(false)}>
          <ScaleIn duration={300} delay={50}>
            <div className="bg-surface-container-lowest rounded-md border border-outline-variant max-w-md w-full max-h-[75vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                <h3 className="font-label text-label-md text-umber">Invite Member</h3>
                <button
                  className="rounded-md bg-surface-container-low text-umber font-label text-label-sm px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150"
                  onClick={() => setShowInvite(false)}
                  aria-label="Close"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <div className="p-gutter-lg space-y-gutter-lg">
                <form onSubmit={handleInvite}>
                  {inviteError && (
                    <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container" role="alert" aria-live="polite">
                      {inviteError}
                    </div>
                  )}
                  {inviteSuccess && (
                    <div className="mb-gutter-md p-gutter-md rounded-md bg-success-container border border-success/30 text-on-success-container">
                      {inviteSuccess}
                    </div>
                  )}
                  <div className="form-group">
                    <label htmlFor="inviteEmail" className="block mb-gutter-xs font-label text-label-md text-umber">
                      Email <span className="text-error">*</span>
                    </label>
                    <input
                      type="email"
                      id="inviteEmail"
                      name="email"
                      value={inviteData.email}
                      onChange={(e) => setInviteData((prev) => ({ ...prev, email: e.target.value }))}
                      className={inputClasses('email')}
                      placeholder="member@example.com"
                    />
                    {inviteErrors.email && (
                      <span className="mt-gutter-xs block font-body text-xs text-error">{inviteErrors.email}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label htmlFor="inviteRole" className="block mb-gutter-xs font-label text-label-md text-umber">
                      Role <span className="text-error">*</span>
                    </label>
                    <select
                      id="inviteRole"
                      name="role"
                      value={inviteData.role}
                      onChange={(e) => setInviteData((prev) => ({ ...prev, role: e.target.value }))}
                      className={inputClasses('role')}
                    >
                      <option value="member">Member</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                    {inviteErrors.role && (
                      <span className="mt-gutter-xs block font-body text-xs text-error">{inviteErrors.role}</span>
                    )}
                  </div>
                  <div className="pt-gutter-md border-t border-outline-variant/60 flex gap-gutter-sm justify-end">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      onClick={() => setShowInvite(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      disabled={loading || inviteInFlight}
                    >
                      {loading || inviteInFlight ? 'Sending...' : 'Send Invitation'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </ScaleIn>
        </div>
      )}
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default OrganisationMembersPage;

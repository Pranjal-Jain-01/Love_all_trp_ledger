// Organisation Detail Page
// Mirrors backend organisation detail route
// Loads the organisation and its members from the organisation service;
// member role changes, removal, invitations, settings and deletion all hit
// real API endpoints instead of being no-ops.

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useRole } from '../../hooks/useRole';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { DetailPageSkeleton } from '@/components/skeletons';
import { organisationService } from '../../services/organisation/organisation.service';
import { useApi } from '../../hooks/useApi';
import DataError from '../../components/common/DataError';

export function OrganisationDetailPage() {
  const { id } = useParams();
  const { refreshOrganisations } = useOrganisationContext();
  const { hasOrgPermission } = useRole();
  const navigate = useNavigate();

  const canManageMembers = hasOrgPermission(id, 'org:manage_members');
  const canManageSettings = hasOrgPermission(id, 'org:manage_settings');

  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  // Settings form
  const [settings, setSettings] = useState({ name: '', description: '', website: '' });
  const [settingsErrors, setSettingsErrors] = useState({});
  const [settingsError, setSettingsError] = useState('');
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Invite form
  const [showInvite, setShowInvite] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'member' });
  const [inviteErrors, setInviteErrors] = useState({});
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  // Inline role editing
  const [editingRole, setEditingRole] = useState(null); // { memberId, role }

  const { data: orgData, loading: orgDetailLoading, error: orgError, refetch: refetchOrg } = useApi(
    () => organisationService.getById(id),
    [id]
  );
  const { data: membersData, loading: membersLoading, error: membersError, refetch: refetchMembers } = useApi(
    () => organisationService.getMembers(id),
    [id]
  );

  const loading = orgDetailLoading || membersLoading;
  const error = orgError || membersError;

  useEffect(() => {
    if (orgData?.data) {
      setSettings({
        name: orgData.data.name || '',
        description: orgData.data.description || '',
        website: orgData.data.website || '',
      });
    }
  }, [orgData]);

  useEffect(() => {
    setMembers(membersData?.data || []);
  }, [membersData]);

  const refetchAll = () => {
    refetchOrg();
    refetchMembers();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsErrors({});
    setSettingsError('');
    setSettingsSaved(false);

    const validation = validateForm(settings, {
      name: [required],
    });

    if (!validation.isValid) {
      setSettingsErrors(validation.errors);
      return;
    }
    if (settingsLoading) return;

    setSettingsLoading(true);
    try {
      await organisationService.updateSettings(id, {
        name: settings.name,
        description: settings.description,
        website: settings.website,
      });
      setSettingsSaved(true);
      await refreshOrganisations();
      await refetchOrg();
    } catch (err) {
      setSettingsError(err.message || 'Failed to save settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleChangeRole = async (member, newRole) => {
    if (newRole === member.role) {
      setEditingRole(null);
      return;
    }
    if (!window.confirm(`Change role for ${member.firstName} ${member.lastName} to "${newRole}"?`)) return;
    setEditingRole({ memberId: member.id, role: newRole });
    try {
      await organisationService.updateMember(id, member.id, { role: newRole });
      await refetchMembers();
      await refreshOrganisations();
    } catch (err) {
      alert(err.message || 'Failed to change role');
    } finally {
      setEditingRole(null);
    }
  };

  const handleRemoveMember = async (member) => {
    if (
      !window.confirm(
        `Remove ${member.firstName} ${member.lastName} from this organisation? This cannot be undone.`
      )
    )
      return;
    try {
      await organisationService.removeMember(id, member.id);
      await refetchMembers();
      await refreshOrganisations();
    } catch (err) {
      alert(err.message || 'Remove failed');
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');

    const validation = validateForm(inviteData, {
      email: [required],
      role: [required],
    });

    if (!validation.isValid) {
      setInviteErrors(validation.errors);
      return;
    }
    // Prevent duplicate submissions while an invitation is in flight
    if (inviteLoading) return;

    setInviteLoading(true);
    try {
      await organisationService.inviteUser(id, inviteData.email, inviteData.role);
      setInviteSuccess('Invitation sent successfully.');
      setInviteData({ email: '', role: 'member' });
      setInviteErrors({});
      setShowInvite(false);
      await refreshOrganisations();
      await refetchMembers();
    } catch (err) {
      setInviteError(err.message || 'Invitation failed');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleDeleteOrganisation = async () => {
    if (
      !window.confirm(
        `Delete organisation "${org.name}"? This cannot be undone and will remove all of its data.`
      )
    )
      return;
    try {
      await organisationService.delete(id);
      await refreshOrganisations();
      navigate(routes.organisation.list);
    } catch (err) {
      alert(err.message || 'Delete failed');
    }
  };

  if (error) return <DataError onRetry={refetchAll} />;
  if (loading) {
    return (
      <ScaleIn duration={400} delay={50}>
        <DetailPageSkeleton />
      </ScaleIn>
    );
  }

  const organisation = orgData?.data || null;
  if (!organisation) {
    return (
      <ScaleIn duration={400} delay={50}>
        <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
          <div className="text-center">
            <h2 className="font-body text-body-md text-error">Organisation not found</h2>
            <Link
              to={routes.organisation.list}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 mt-gutter-md"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              Back to Organisations
            </Link>
          </div>
        </div>
      </ScaleIn>
    );
  }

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
     ${settingsErrors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant focus:border-primary'}
     focus:outline-none focus-visible:ring-2 focus-visible:ring-${settingsErrors[errorKey] ? 'error/30' : 'primary/20'}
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
                  to={routes.organisation.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{organisation.name}</h1>
                <p className="font-body text-body-sm text-on-surface-variant">{organisation.description || 'No description'}</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                {canManageSettings && (
                  <Link
                    to={routes.organisation.edit(id)}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-sm px-3 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">edit</span>
                    Edit Organisation
                  </Link>
                )}
                <Link
                  to={routes.organisation.members(id)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">people</span>
                  Manage Members
                </Link>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            <div className="flex gap-gutter-md mb-gutter-lg">
              <button
                className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'overview' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'members' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                onClick={() => setActiveTab('members')}
              >
                Members
              </button>
              {canManageSettings && (
                <button
                  className={`flex items-center gap-gutter-xs rounded-md border px-3 py-2 font-label text-label-sm transition-colors duration-150 ${activeTab === 'settings' ? 'bg-primary-container border-primary/30 text-on-primary-container' : 'bg-surface-container-low border-outline-variant/60 text-umber hover:bg-surface-container-low/90'}`}
                  onClick={() => setActiveTab('settings')}
                >
                  Settings
                </button>
              )}
            </div>

            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Members</div>
                    <div className="font-mono text-body-lg text-umber font-semibold">{organisation.memberCount || 0}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Documents</div>
                    <div className="font-mono text-body-lg text-umber font-semibold">{organisation.documentCount || 0}</div>
                  </div>
                </div>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md">
                    <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-xs">Programmes</div>
                    <div className="font-mono text-body-lg text-umber font-semibold">{organisation.programmeCount || 0}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'members' && (
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-md border-b border-outline-variant/60 flex items-center justify-between">
                  <h3 className="font-label text-label-md text-umber">Members</h3>
                  {canManageMembers && (
                    <button
                      onClick={() => setShowInvite(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary font-label text-label-sm px-3 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      disabled={inviteLoading}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">person_add</span>
                      Invite Member
                    </button>
                  )}
                </div>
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
                        {members.map((member, index) => (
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
                                  <option value="owner">Owner</option>
                                  <option value="admin">Admin</option>
                                  <option value="manager">Manager</option>
                                  <option value="member">Member</option>
                                </select>
                              ) : (
                                <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${roleVariant(member.role)}`}>
                                  {member.role}
                                </span>
                              )}
                            </td>
                            <td className="p-gutter-sm font-mono text-xs text-on-surface-variant">{formatDate(member.joinedAt)}</td>
                            <td className="p-gutter-sm">
                              <span className={`inline-flex items-center justify-center min-w-[60px] rounded-sm px-2 py-1 font-mono text-[11px] border ${statusVariant(member.isActive)}`}>
                                {member.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="p-gutter-sm text-right">
                              {canManageMembers && (
                                <div className="flex items-center gap-gutter-xs">
                                  {editingRole && editingRole.memberId === member.id ? (
                                    <>
                                      <button
                                        onClick={() => handleChangeRole(member, editingRole.role)}
                                        className="inline-flex items-center justify-center gap-1 rounded-md bg-success text-on-success font-label text-label-xs px-2 py-1 hover:bg-success/90 disabled:bg-success/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success/30"
                                        disabled={editingRole.role === member.role}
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
                                        onClick={() => handleChangeRole(member, member.role)}
                                        className="inline-flex items-center justify-center gap-1 rounded-md border border-outline-variant/60 bg-surface-container-low text-umber font-label text-label-xs px-2 py-1 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                                      >
                                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">edit</span>
                                        Edit Role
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
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'settings' && canManageSettings && (
              <>
                <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md border-b border-outline-variant/60">
                    <h3 className="font-label text-label-md text-umber">Organisation Settings</h3>
                  </div>
                  {settingsSaved && (
                    <div className="mb-gutter-md p-gutter-md rounded-md bg-success-container border border-success/30 text-on-success-container">
                      Settings saved.
                    </div>
                  )}
                  {settingsError && (
                    <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container" role="alert" aria-live="polite">
                      {settingsError}
                    </div>
                  )}
                  <form className="p-gutter-lg space-y-gutter-lg" onSubmit={handleSaveSettings}>
                    <div className="form-group">
                      <label htmlFor="name" className="block mb-gutter-xs font-label text-label-md text-umber">
                        Organisation Name <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={settings.name}
                        onChange={(e) => setSettings((prev) => ({ ...prev, name: e.target.value }))}
                        className={inputClasses('name')}
                      />
                      {settingsErrors.name && (
                        <span className="mt-gutter-xs block font-body text-xs text-error">{settingsErrors.name}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">
                        Description
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={settings.description}
                        onChange={(e) => setSettings((prev) => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className={inputClasses('description')}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="website" className="block mb-gutter-xs font-label text-label-md text-umber">
                        Website
                      </label>
                      <input
                        type="url"
                        id="website"
                        name="website"
                        value={settings.website}
                        onChange={(e) => setSettings((prev) => ({ ...prev, website: e.target.value }))}
                        className={inputClasses('website')}
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      disabled={settingsLoading}
                    >
                      {settingsLoading ? 'Saving...' : 'Save Settings'}
                    </button>
                  </form>
                </div>

                <div className="mt-gutter-lg rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                  <div className="p-gutter-md border-b border-outline-variant/60">
                    <h3 className="font-label text-label-md text-umber">Danger Zone</h3>
                  </div>
                  <div className="p-gutter-lg">
                    <p className="font-body text-body-sm text-error mb-gutter-md">
                      Deleting this organisation cannot be undone. All members, programmes,
                      contributions and documents belonging to it will be removed.
                    </p>
                    <button
                      type="button"
                      onClick={handleDeleteOrganisation}
                      className="inline-flex items-center justify-center gap-2 rounded-md bg-error text-on-error font-label text-label-md px-4 py-2 hover:bg-error/90 disabled:bg-error/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
                      disabled={settingsLoading}
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">delete</span>
                      Delete Organisation
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </CardShell>
      </div>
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

export default OrganisationDetailPage;

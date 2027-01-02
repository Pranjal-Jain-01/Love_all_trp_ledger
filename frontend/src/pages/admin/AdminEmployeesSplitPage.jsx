import { useState, useEffect } from 'react';
import { StaggeredList, ScaleIn, SlideUp } from '../../components/animations';
import { ProfileSkeleton } from '@/components/skeletons';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';
import { organisationService } from '../../services/organisation/organisation.service';
import { useApi } from '../../hooks/useApi';
import DataError from '../../components/common/DataError';

// Admin Employee Management (Split: Team Roster & Invitations)
// Backed by the organisation service: getMembers, inviteUser, updateMember, removeMember.
// Actions without a matching backend operation (resend, revoke, copy link) are
// disabled with an explanation instead of faking a result.

export function AdminEmployeesSplitPage() {
  const { currentOrganisation } = useOrganisationContext();
  const orgId = currentOrganisation?.id;

  const [activeTab, setActiveTab] = useState('roster');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'member' });
  const [inviteErrors, setInviteErrors] = useState({});
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  // Invitations sent during this session (inviteUser is the only invite-backed API).
  const [invites, setInvites] = useState([]);
  const [editingMember, setEditingMember] = useState(null); // { memberId, role }
  const [viewMember, setViewMember] = useState(null);
  const [actionInFlight, setActionInFlight] = useState(null); // member id for toggle/remove

  const roles = [
    'Programme Manager',
    'Field Coordinator',
    'Finance Officer',
    'M&E Specialist',
    'Community Mobiliser',
    'Data Analyst',
    'Finance Assistant',
    'Admin Assistant',
    'Member',
  ];

  const { data, loading, error, refetch } = useApi(
    () => {
      if (!orgId) return Promise.resolve({ data: [] });
      return organisationService.getMembers(orgId);
    },
    [orgId]
  );

  const members = (data?.data || []).map((m) => ({
    id: m.id,
    name: (m.firstName || m.name || '').trim()
      ? `${m.firstName || m.name || ''} ${m.lastName || ''}`.trim()
      : m.email,
    email: m.email || '',
    role: m.role || 'Member',
    isActive: m.isActive !== false,
    joinedAt: m.joinedAt || '',
  }));

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteErrors({});

    const validation = validateForm(inviteForm, {
      email: [required, email],
      role: [required],
    });

    if (!validation.isValid) {
      setInviteErrors(validation.errors);
      return;
    }
    // Prevent duplicate submissions while an invitation is in flight
    if (inviteLoading) return;
    if (!orgId) {
      setInviteError('No organisation selected.');
      return;
    }

    setInviteLoading(true);
    try {
      await organisationService.inviteUser(orgId, inviteForm.email, inviteForm.role);
      setInviteSuccess('Invitation sent successfully.');
      setInvites((prev) => [
        ...prev,
        {
          id: `inv-${Date.now()}`,
          name: inviteForm.email.split('@')[0],
          email: inviteForm.email,
          role: inviteForm.role,
          status: 'pending',
          sentAt: new Date().toISOString(),
        },
      ]);
      setInviteForm({ email: '', role: 'member' });
      setShowInviteModal(false);
      await refetch();
    } catch (err) {
      setInviteError(err.message || 'Invitation failed');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleToggleMember = async (member) => {
    const target = member.isActive ? 'inactive' : 'active';
    if (
      !window.confirm(`${target === 'inactive' ? 'Deactivate' : 'Activate'} ${member.name}?`)
    )
      return;
    setActionInFlight(member.id);
    try {
      await organisationService.updateMember(orgId, member.id, {
        isActive: target === 'active',
      });
      await refetch();
    } catch (err) {
      alert(err.message || `Failed to ${target} member`);
    } finally {
      setActionInFlight(null);
    }
  };

  const handleSetEditingRole = (member) => {
    setEditingMember({ memberId: member.id, role: member.role });
  };

  const handleSaveRole = async (member) => {
    if (!editingMember || editingMember.memberId !== member.id) return;
    if (editingMember.role === member.role) {
      setEditingMember(null);
      return;
    }
    if (
      !window.confirm(
        `Change role for ${member.name} to "${editingMember.role}"?`
      )
    )
      return;
    setActionInFlight(member.id);
    try {
      await organisationService.updateMember(orgId, member.id, { role: editingMember.role });
      await refetch();
      setEditingMember(null);
    } catch (err) {
      alert(err.message || 'Failed to change role');
    } finally {
      setActionInFlight(null);
    }
  };

  const handleRemoveMember = async (member) => {
    if (
      !window.confirm(
        `Remove ${member.name} from this organisation? This cannot be undone.`
      )
    )
      return;
    setActionInFlight(member.id);
    try {
      await organisationService.removeMember(orgId, member.id);
      await refetch();
    } catch (err) {
      alert(err.message || 'Remove failed');
    } finally {
      setActionInFlight(null);
    }
  };

  const handleUnsupportedAction = (action) => {
    alert(
      `${action} is not supported by the connected organisation API (no backend endpoint exposed for this action).`
    );
  };

  if (error) return <DataError onRetry={refetch} />;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface">
        {/* Header */}
        <header className="bg-white border-b border-sand-border sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <StaggeredList stagger={90}>
              <div className="flex items-center gap-4">
                <a
                  href="/admin-employees"
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container-low transition-colors"
                >
                  <span className="material-symbols-outlined text-[24px] text-clay">arrow_back</span>
                  <span className="font-body font-semibold text-umber">Back to Employees</span>
                </a>
                <div className="border-l border-sand-border pl-4">
                  <h1 className="font-display font-bold text-2xl text-umber">Employee Management</h1>
                  <p className="font-body text-sm text-umber-muted">Split view: Roster &amp; Invites</p>
                </div>
              </div>
            </StaggeredList>
          </div>

          {/* Tab Navigation */}
          <StaggeredList stagger={90}>
            <div className="border-t border-sand-border">
              <nav className="max-w-7xl mx-auto px-6 flex" aria-label="Employee management tabs">
                <button
                  onClick={() => setActiveTab('roster')}
                  className={`flex items-center gap-2 px-6 py-4 border-b-2 font-body font-semibold text-sm transition-colors ${
                    activeTab === 'roster'
                      ? 'border-clay text-clay'
                      : 'border-transparent text-umber-muted hover:text-umber hover:border-sand-border'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">groups</span>
                  <span>Team Roster</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'roster' ? 'bg-clay/10 text-clay' : 'bg-sand-border text-umber-muted'}`}>
                    {members.length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('invites')}
                  className={`flex items-center gap-2 px-6 py-4 border-b-2 font-body font-semibold text-sm transition-colors ${
                    activeTab === 'invites'
                      ? 'border-clay text-clay'
                      : 'border-transparent text-umber-muted hover:text-umber hover:border-sand-border'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  <span>Invitations</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'invites' ? 'bg-clay/10 text-clay' : 'bg-sand-border text-umber-muted'}`}>
                    {invites.filter((i) => i.status === 'pending').length}
                  </span>
                </button>
              </nav>
            </div>
          </StaggeredList>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          {/* Roster Tab */}
          {activeTab === 'roster' && (
            <div className="flex flex-col gap-6">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-display font-bold text-xl text-umber">Team Roster</h2>
                  <span className="px-3 py-1 rounded-full bg-clay/10 text-clay font-body font-semibold text-sm">
                    {members.filter((e) => e.isActive).length} Active
                  </span>
                </div>
                <button
                  onClick={() => setShowInviteModal(true)}
                  disabled={!orgId || loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors self-end md:self-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[18px]">person_add</span>
                  <span>Invite New Employee</span>
                </button>
              </div>

              {/* Roster Table */}
              <div className="bg-white rounded-2xl border border-sand-border overflow-hidden">
                {loading ? (
                  <div className="p-12 text-center">
                    <ProfileSkeleton />
                  </div>
                ) : members.length === 0 ? (
                  <div className="p-12 text-center">
                    <span className="material-symbols-outlined text-[48px] text-umber-muted mb-4 block" aria-hidden="true">groups</span>
                    <h3 className="font-display font-semibold text-lg text-umber mb-2">No team members yet</h3>
                    <p className="font-body text-sm text-umber-muted mb-6">Invite your first employee to get started</p>
                    <button
                      onClick={() => setShowInviteModal(true)}
                      disabled={!orgId || loading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[18px]">person_add</span>
                      <span>Invite Employee</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-surface border-b border-sand-border">
                        <tr>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Member</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Role</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Joined</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-border/50">
                        {members.map((emp, index) => {
                          const isEditing = editingMember?.memberId === emp.id;
                          return (
                            <tr
                              key={emp.id}
                              className="animate-slide-up hover:bg-surface/50 transition-colors"
                              style={{ animationDelay: `${index * 50}ms` }}
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-clay/10 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-clay text-[20px]">person</span>
                                  </div>
                                  <div>
                                    <p className="font-body font-semibold text-sm text-umber">{emp.name}</p>
                                    <p className="font-body text-xs text-umber-muted">{emp.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                {isEditing ? (
                                  <select
                                    value={editingMember.role}
                                    onChange={(e) =>
                                      setEditingMember({ memberId: emp.id, role: e.target.value })
                                    }
                                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-sand-border text-sm text-umber focus:outline-none focus:border-clay"
                                  >
                                    {roles.map((r) => (
                                      <option key={r} value={r}>
                                        {r}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  <div>
                                    <p className="font-body text-sm text-umber">{emp.role}</p>
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                  emp.isActive
                                    ? 'bg-atlas-success-bg text-atlas-success-ink border-atlas-success-ink/20'
                                    : 'bg-atlas-error-bg text-atlas-error-ink border-atlas-error-ink/20'
                                }`}>
                                  <span
                                    className={`material-symbols-outlined text-[12px] mr-1 ${
                                      emp.isActive ? 'text-atlas-success-ink' : 'text-atlas-error-ink'
                                    }`}
                                  >
                                    {emp.isActive ? 'check_circle' : 'block'}
                                  </span>
                                  {emp.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <p className="font-body text-sm text-umber">
                                  {emp.joinedAt ? new Date(emp.joinedAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  }) : '—'}
                                </p>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                    aria-label={`View ${emp.name}`}
                                    onClick={() => {
                                      setViewMember(emp);
                                    }}
                                    disabled={actionInFlight !== null}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                                  </button>
                                  {isEditing ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleSaveRole(emp)}
                                        disabled={actionInFlight !== null}
                                        className="px-3 py-1.5 rounded-xl bg-clay text-white font-body font-semibold text-xs hover:bg-clay-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingMember(null)}
                                        className="px-3 py-1.5 rounded-xl border border-sand-border text-umber font-body font-semibold text-xs hover:bg-surface transition-colors"
                                      >
                                        Cancel
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                      aria-label={`Change role for ${emp.name}`}
                                      onClick={() => handleSetEditingRole(emp)}
                                      disabled={actionInFlight !== null}
                                    >
                                      <span className="material-symbols-outlined text-[20px]">edit</span>
                                    </button>
                                  )}
                                  <button
                                    className="p-2 rounded-lg text-umber-muted hover:text-atlas-error-ink hover:bg-atlas-error-bg transition-colors"
                                    aria-label={`${emp.isActive ? 'Deactivate' : 'Activate'} ${emp.name}`}
                                    onClick={() => handleToggleMember(emp)}
                                    disabled={actionInFlight !== null}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">
                                      {emp.isActive ? 'block' : 'check_circle'}
                                    </span>
                                  </button>
                                  <button
                                    className="p-2 rounded-lg text-umber-muted hover:text-atlas-error-ink hover:bg-atlas-error-bg transition-colors"
                                    aria-label={`Remove ${emp.name}`}
                                    onClick={() => handleRemoveMember(emp)}
                                    disabled={actionInFlight !== null}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">delete</span>
                                  </button>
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
          )}

          {/* Invites Tab */}
          {activeTab === 'invites' && (
            <div className="flex flex-col gap-6">
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-display font-bold text-xl text-umber">Pending Invitations</h2>
                  <span className="px-3 py-1 rounded-full bg-ochre/10 text-ochre font-body font-semibold text-sm">
                    {invites.filter((i) => i.status === 'pending').length} Pending
                  </span>
                </div>
                <button
                  onClick={() => setShowInviteModal(true)}
                  disabled={!orgId || loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors self-end md:self-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  <span>Send Invitation</span>
                </button>
              </div>

              {/* Invites Table */}
              <div className="bg-white rounded-2xl border border-sand-border overflow-hidden">
                {inviteLoading ? (
                  <div className="p-12 text-center">
                    <ProfileSkeleton />
                  </div>
                ) : invites.length === 0 ? (
                  <div className="p-12 text-center">
                    <span className="material-symbols-outlined text-[48px] text-umber-muted mb-4 block" aria-hidden="true">send</span>
                    <h3 className="font-display font-semibold text-lg text-umber mb-2">No invitations sent yet</h3>
                    <p className="font-body text-sm text-umber-muted mb-6">Send your first invitation to onboard team members</p>
                    <button
                      onClick={() => setShowInviteModal(true)}
                      disabled={!orgId || loading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="material-symbols-outlined text-[18px]">send</span>
                      <span>Send Invitation</span>
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-surface border-b border-sand-border">
                        <tr>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Invitee</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Role</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Sent</th>
                          <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sand-border/50">
                        {invites.map((invite, index) => (
                          <tr
                            key={invite.id}
                            className="animate-slide-up hover:bg-surface/50 transition-colors"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-body font-semibold text-sm text-umber">{invite.name}</p>
                                <p className="font-body text-xs text-umber-muted">{invite.email}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-body text-sm text-umber">{invite.role}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-3 py-1 rounded-full bg-ochre/10 text-ochre font-body font-semibold text-xs border border-ochre/20">
                                Pending
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <p className="font-body text-sm text-umber">
                                {new Date(invite.sentAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </p>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleUnsupportedAction('Resend invitation')}
                                  className="p-2 rounded-lg text-umber-muted hover:bg-clay/10 transition-colors"
                                  title="Resend is not exposed by the connected organisation API"
                                >
                                  <span className="material-symbols-outlined text-[20px]">refresh</span>
                                </button>
                                <button
                                  onClick={() => handleUnsupportedAction('Revoke invitation')}
                                  className="p-2 rounded-lg text-umber-muted hover:bg-clay/10 transition-colors"
                                  title="Revoke is not exposed by the connected organisation API"
                                >
                                  <span className="material-symbols-outlined text-[20px]">cancel</span>
                                </button>
                                <button
                                  onClick={() => handleUnsupportedAction('Copy invitation link')}
                                  className="p-2 rounded-lg text-umber-muted hover:bg-clay/10 transition-colors"
                                  title="Invitation tokens are managed by the backend; link copy is not available here"
                                >
                                  <span className="material-symbols-outlined text-[20px]">content_copy</span>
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
          )}

          {/* Invite Modal */}
          {showInviteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowInviteModal(false)}>
              <ScaleIn duration={300} delay={50}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-sand-border flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-umber">Invite New Employee</h3>
                  <button
                    onClick={() => setShowInviteModal(false)}
                    className="p-2 rounded-lg text-umber-muted hover:text-umber hover:bg-sand-border/50 transition-colors"
                    aria-label="Close modal"
                  >
                    <span className="material-symbols-outlined text-[24px]">close</span>
                  </button>
                </div>
                {orgId ? null : (
                  <div className="p-6 text-center text-atlas-error-ink font-body font-semibold text-sm">
                    No organisation selected — invitations cannot be sent.
                  </div>
                )}
                <form onSubmit={handleInviteSubmit} className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="invite-email" className="font-body font-semibold text-sm text-umber block mb-1.5">Email <span className="text-atlas-error-ink">*</span></label>
                      <input
                        id="invite-email"
                        type="email"
                        value={inviteForm.email}
                        onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                        placeholder="name@organisation.org"
                        className={`w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20 ${
                          inviteErrors.email ? 'border-atlas-error-ink' : ''
                        }`}
                        required
                      />
                      {inviteErrors.email && <span className="block text-xs text-atlas-error-ink mt-1">{inviteErrors.email}</span>}
                    </div>
                    <div>
                      <label htmlFor="invite-role" className="font-body font-semibold text-sm text-umber block mb-1.5">Role <span className="text-atlas-error-ink">*</span></label>
                      <select
                        id="invite-role"
                        value={inviteForm.role}
                        onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                        required
                      >
                        <option value="">Select role</option>
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                      {inviteErrors.role && <span className="block text-xs text-atlas-error-ink mt-1">{inviteErrors.role}</span>}
                    </div>
                  </div>
                  {inviteError && <div className="p-3 rounded bg-atlas-error-bg border border-atlas-error-ink/30 text-atlas-error-ink text-sm">{inviteError}</div>}
                  {inviteSuccess && <div className="p-3 rounded bg-atlas-success-bg border border-atlas-success-ink/30 text-atlas-success-ink text-sm">{inviteSuccess}</div>}
                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowInviteModal(false)}
                      className="flex-1 px-5 py-3 rounded-xl border border-sand-border text-umber font-body font-semibold text-sm hover:bg-surface transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={inviteLoading || !orgId}
                      className="flex-1 px-5 py-3 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {inviteLoading ? (
                        <>
                          <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                          </svg>
                          Sending...
                        </>
                      ) : (
                        'Send Invitation'
                      )}
                    </button>
                  </div>
                </form>
                </div>
                </ScaleIn>
              </div>
            )}

          {/* Member View Modal */}
          {viewMember && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setViewMember(null)}>
              <ScaleIn duration={300} delay={50}>
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-sand-border flex items-center justify-between">
                  <h3 className="font-display font-bold text-xl text-umber">Member Details</h3>
                  <button
                    onClick={() => setViewMember(null)}
                    className="p-2 rounded-lg text-umber-muted hover:text-umber hover:bg-sand-border/50 transition-colors"
                    aria-label="Close modal"
                  >
                    <span className="material-symbols-outlined text-[24px]">close</span>
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="font-body text-xs text-umber-muted uppercase tracking-wider">Name</p>
                      <p className="font-body font-semibold text-sm text-umber">{viewMember.name}</p>
                    </div>
                    <div>
                      <p className="font-body text-xs text-umber-muted uppercase tracking-wider">Email</p>
                      <p className="font-mono text-mono-sm text-umber">{viewMember.email}</p>
                    </div>
                    <div>
                      <p className="font-body text-xs text-umber-muted uppercase tracking-wider">Role</p>
                      <p className="font-body font-semibold text-sm text-umber">{viewMember.role}</p>
                    </div>
                    <div>
                      <p className="font-body text-xs text-umber-muted uppercase tracking-wider">Status</p>
                      <span className={`inline-flex px-3 py-1 rounded-full ${
                        viewMember.isActive
                          ? 'bg-atlas-success-bg text-atlas-success-ink border border-atlas-success-ink/20'
                          : 'bg-atlas-error-bg text-atlas-error-ink border border-atlas-error-ink/20'
                      } text-xs font-semibold`}
                      >
                        {viewMember.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-sm text-umber-muted">
                    Use the roster table to change this member's role, activate/deactivate, or remove them.
                  </p>
                </div>
                </div>
                </ScaleIn>
              </div>
            )}
          )
        </main>
        </div>
    </SlideUp>
  );
}

export default AdminEmployeesSplitPage;

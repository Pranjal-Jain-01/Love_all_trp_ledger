import { useState, useEffect } from 'react';
import { StaggeredList, Skeleton, ScaleIn, SlideUp } from '../../components/animations';

export function AdminEmployeesSplitPage() {
  const [activeTab, setActiveTab] = useState('roster');
  const [rosterLoading, setRosterLoading] = useState(true);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [rosterEmployees, setRosterEmployees] = useState([]);
  const [invites, setInvites] = useState([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: '',
    email: '',
    role: '',
    department: '',
    employeeId: '',
    phone: '',
    location: '',
    sendEmail: true
  });

  // Mock data
  const mockRoster = [
    {
      id: 'EMP-001',
      name: 'Priya Nair',
      email: 'priya.nair@sahyadritrust.org',
      role: 'Programme Manager',
      department: 'Operations',
      status: 'active',
      joinedDate: '2024-01-15',
      employeeId: 'ASIP-NGO-042',
      phone: '+91 98765 43210',
      location: 'Bangalore, Karnataka',
      lastActive: '2024-12-15 14:30',
      permissions: ['programme:read', 'programme:write', 'disbursement:approve', 'report:generate']
    },
    {
      id: 'EMP-002',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@sahyadritrust.org',
      role: 'Field Coordinator',
      department: 'Field Operations',
      status: 'active',
      joinedDate: '2024-03-22',
      employeeId: 'ASIP-NGO-043',
      phone: '+91 98765 43211',
      location: 'Mysore, Karnataka',
      lastActive: '2024-12-15 10:15',
      permissions: ['field:read', 'field:write', 'attestation:create', 'document:upload']
    },
    {
      id: 'EMP-003',
      name: 'Anita Desai',
      email: 'anita.desai@sahyadritrust.org',
      role: 'Finance Officer',
      department: 'Finance',
      status: 'active',
      joinedDate: '2023-11-10',
      employeeId: 'ASIP-NGO-044',
      phone: '+91 98765 43212',
      location: 'Bangalore, Karnataka',
      lastActive: '2024-12-14 16:45',
      permissions: ['finance:read', 'finance:write', 'disbursement:create', 'ledger:reconcile']
    },
    {
      id: 'EMP-004',
      name: 'Vikram Singh',
      email: 'vikram.singh@sahyadritrust.org',
      role: 'M&E Specialist',
      department: 'Monitoring & Evaluation',
      status: 'inactive',
      joinedDate: '2024-02-05',
      employeeId: 'ASIP-NGO-045',
      phone: '+91 98765 43213',
      location: 'Chennai, Tamil Nadu',
      lastActive: '2024-11-20 09:30',
      permissions: ['me:read', 'me:write', 'report:generate', 'attestation:review']
    },
    {
      id: 'EMP-005',
      name: 'Meera Patel',
      email: 'meera.patel@sahyadritrust.org',
      role: 'Community Mobiliser',
      department: 'Field Operations',
      status: 'active',
      joinedDate: '2024-04-18',
      employeeId: 'ASIP-NGO-046',
      phone: '+91 98765 43214',
      location: 'Ahmedabad, Gujarat',
      lastActive: '2024-12-15 11:20',
      permissions: ['field:read', 'field:write', 'community:manage', 'document:upload']
    },
  ];

  const mockInvites = [
    {
      id: 'INV-001',
      name: 'Arjun Reddy',
      email: 'arjun.reddy@sahyadritrust.org',
      role: 'Data Analyst',
      department: 'Monitoring & Evaluation',
      status: 'pending',
      invitedDate: '2024-12-10',
      invitedBy: 'Priya Nair',
      expiresAt: '2024-12-24',
      token: 'inv_abc123xyz'
    },
    {
      id: 'INV-002',
      name: 'Kavya Iyer',
      email: 'kavya.iyer@sahyadritrust.org',
      role: 'Field Coordinator',
      department: 'Field Operations',
      status: 'accepted',
      invitedDate: '2024-12-05',
      invitedBy: 'Rajesh Kumar',
      acceptedDate: '2024-12-06',
      expiresAt: null,
      token: 'inv_def456uvw'
    },
    {
      id: 'INV-003',
      name: 'Suresh Menon',
      email: 'suresh.menon@sahyadritrust.org',
      role: 'Finance Assistant',
      department: 'Finance',
      status: 'expired',
      invitedDate: '2024-11-15',
      invitedBy: 'Anita Desai',
      expiresAt: '2024-11-29',
      token: 'inv_ghi789rst'
    },
  ];

  const roles = [
    'Programme Manager',
    'Field Coordinator',
    'Finance Officer',
    'M&E Specialist',
    'Community Mobiliser',
    'Data Analyst',
    'Finance Assistant',
    'Admin Assistant'
  ];

  const departments = [
    'Operations',
    'Field Operations',
    'Finance',
    'Monitoring & Evaluation',
    'Administration',
    'Communications'
  ];

  useEffect(() => {
    setTimeout(() => {
      setRosterEmployees(mockRoster);
      setInvites(mockInvites);
      setRosterLoading(false);
    }, 500);
  }, []);

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-atlas-success-bg text-atlas-success-ink border-atlas-success-ink/20',
      inactive: 'bg-atlas-error-bg text-atlas-error-ink border-atlas-error-ink/20',
      pending: 'bg-ochre/10 text-ochre border-ochre/20',
      accepted: 'bg-atlas-success-bg text-atlas-success-ink border-atlas-success-ink/20',
      expired: 'bg-atlas-error-bg text-atlas-error-ink border-atlas-error-ink/20'
    };
    return styles[status] || styles.active;
  };

  const getStatusLabel = (status) => {
    const labels = {
      active: 'Active',
      inactive: 'Inactive',
      pending: 'Pending',
      accepted: 'Accepted',
      expired: 'Expired'
    };
    return labels[status] || status;
  };

  const getStatusIcon = (status) => {
    const icons = {
      active: 'check_circle',
      inactive: 'cancel',
      pending: 'schedule',
      accepted: 'check_circle',
      expired: 'error'
    };
    return icons[status] || 'help';
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setInviteLoading(false);
    setShowInviteModal(false);
    setInviteForm({
      name: '',
      email: '',
      role: '',
      department: '',
      employeeId: '',
      phone: '',
      location: '',
      sendEmail: true
    });
    // In real app, would add to invites list
  };

  const handleResendInvite = (invite) => {
    // In real app, would call API to resend
    alert(`Resending invite to ${invite.email}`);
  };

  const handleRevokeInvite = (invite) => {
    if (confirm(`Revoke invite for ${invite.name}?`)) {
      // In real app, would call API
      alert(`Invite revoked for ${invite.name}`);
    }
  };

  const handleCopyInviteLink = (invite) => {
    const link = `${window.location.origin}/accept-invite?token=${invite.token}`;
    navigator.clipboard.writeText(link);
    alert('Invite link copied to clipboard');
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-white border-b border-sand-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <StaggeredList stagger={90}>
            <div className="flex items-center gap-4">
            <a href="/admin-employees" className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-container-low transition-colors">
              <span className="material-symbols-outlined text-[24px] text-clay">arrow_back</span>
              <span className="font-body font-semibold text-umber">Back to Employees</span>
            </a>
            <div className="border-l border-sand-border pl-4">
              <h1 className="font-display font-bold text-2xl text-umber">Employee Management</h1>
              <p className="font-body text-sm text-umber-muted">Split view: Roster & Invites</p>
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
                {rosterEmployees.length}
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
                {invites.filter(i => i.status === 'pending').length}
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
                  {rosterEmployees.filter(e => e.status === 'active').length} Active
                </span>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors self-end md:self-auto"
              >
                <span className="material-symbols-outlined text-[18px]">person_add</span>
                <span>Invite New Employee</span>
              </button>
            </div>

            {/* Roster Table */}
            <div className="bg-white rounded-2xl border border-sand-border overflow-hidden">
              {rosterLoading ? (
                <div className="p-12 text-center">
                  <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
                  <p className="font-body text-umber-muted">Loading roster...</p>
                </div>
              ) : rosterEmployees.length === 0 ? (
                <div className="p-12 text-center">
                  <span className="material-symbols-outlined text-[48px] text-umber-muted mb-4 block" aria-hidden="true">groups</span>
                  <h3 className="font-display font-semibold text-lg text-umber mb-2">No team members yet</h3>
                  <p className="font-body text-sm text-umber-muted mb-6">Invite your first employee to get started</p>
                  <button
                    onClick={() => setShowInviteModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors"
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
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Role & Department</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Last Active</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Permissions</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-border/50">
                      {rosterEmployees.map((emp, index) => (
                        <tr key={emp.id} className="animate-slide-up hover:bg-surface/50 transition-colors" style={{ animationDelay: `${index * 50}ms` }}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-clay/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-clay text-[20px]">person</span>
                              </div>
                              <div>
                                <p className="font-body font-semibold text-sm text-umber">{emp.name}</p>
                                <p className="font-body text-xs text-umber-muted">{emp.employeeId} · {emp.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-body text-sm text-umber">{emp.role}</p>
                              <p className="font-body text-xs text-umber-muted">{emp.department}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(emp.status)}`}>
                              <span className={`material-symbols-outlined text-[12px] mr-1 ${
                                emp.status === 'active' ? 'text-atlas-success-ink' : 'text-atlas-error-ink'
                              }`}>
                                {getStatusIcon(emp.status)}
                              </span>
                              {getStatusLabel(emp.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-body text-sm text-umber">{emp.lastActive}</p>
                            <p className="font-body text-xs text-umber-muted">{emp.location}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {emp.permissions.slice(0, 3).map((perm, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded text-xs font-medium bg-clay/10 text-clay">
                                  {perm.replace(':', ' → ')}
                                </span>
                              ))}
                              {emp.permissions.length > 3 && (
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-sand-border text-umber-muted">
                                  +{emp.permissions.length - 3} more
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                aria-label={`View ${emp.name}`}
                              >
                                <span className="material-symbols-outlined text-[20px]">visibility</span>
                              </button>
                              <button
                                className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                aria-label={`Edit ${emp.name}`}
                              >
                                <span className="material-symbols-outlined text-[20px]">edit</span>
                              </button>
                              <button
                                className="p-2 rounded-lg text-umber-muted hover:text-atlas-error-ink hover:bg-atlas-error-bg transition-colors"
                                aria-label={`${emp.status === 'active' ? 'Deactivate' : 'Activate'} ${emp.name}`}
                              >
                                <span className="material-symbols-outlined text-[20px]">
                                  {emp.status === 'active' ? 'block' : 'check_circle'}
                                </span>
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

        {/* Invites Tab */}
        {activeTab === 'invites' && (
          <div className="flex flex-col gap-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <h2 className="font-display font-bold text-xl text-umber">Pending Invitations</h2>
                <span className="px-3 py-1 rounded-full bg-ochre/10 text-ochre font-body font-semibold text-sm">
                  {invites.filter(i => i.status === 'pending').length} Pending
                </span>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors self-end md:self-auto"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>Send Invitation</span>
              </button>
            </div>

            {/* Invites Table */}
            <div className="bg-white rounded-2xl border border-sand-border overflow-hidden">
              {inviteLoading ? (
                <div className="p-12 text-center">
                  <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
                  <p className="font-body text-umber-muted">Loading invitations...</p>
                </div>
              ) : invites.length === 0 ? (
                <div className="p-12 text-center">
                  <span className="material-symbols-outlined text-[48px] text-umber-muted mb-4 block" aria-hidden="true">send</span>
                  <h3 className="font-display font-semibold text-lg text-umber mb-2">No invitations sent yet</h3>
                  <p className="font-body text-sm text-umber-muted mb-6">Send your first invitation to onboard team members</p>
                  <button
                    onClick={() => setShowInviteModal(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-clay text-white font-body font-semibold text-sm hover:bg-clay-hover transition-colors"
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
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Role & Department</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Status</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Invited</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Expires</th>
                        <th className="px-6 py-4 text-left font-body font-semibold text-sm text-umber-muted uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-border/50">
                      {invites.map((invite, index) => (
                        <tr key={invite.id} className="animate-slide-up hover:bg-surface/50 transition-colors" style={{ animationDelay: `${index * 50}ms` }}>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-body font-semibold text-sm text-umber">{invite.name}</p>
                              <p className="font-body text-xs text-umber-muted">{invite.email}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-body text-sm text-umber">{invite.role}</p>
                              <p className="font-body text-xs text-umber-muted">{invite.department}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(invite.status)}`}>
                              <span className={`material-symbols-outlined text-[12px] mr-1 ${
                                invite.status === 'accepted' ? 'text-atlas-success-ink' :
                                invite.status === 'pending' ? 'text-ochre' :
                                'text-atlas-error-ink'
                              }`}>
                                {getStatusIcon(invite.status)}
                              </span>
                              {getStatusLabel(invite.status)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-body text-sm text-umber">
                              {new Date(invite.invitedDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                            <p className="font-body text-xs text-umber-muted">by {invite.invitedBy}</p>
                          </td>
                          <td className="px-6 py-4">
                            {invite.expiresAt ? (
                              <p className={`font-body text-sm ${invite.status === 'pending' && new Date(invite.expiresAt) < new Date() ? 'text-atlas-error-ink' : 'text-umber'}`}>
                                {new Date(invite.expiresAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </p>
                            ) : (
                              <p className="font-body text-sm text-umber-muted">—</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              {invite.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleResendInvite(invite)}
                                    className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                    aria-label={`Resend invite to ${invite.name}`}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">refresh</span>
                                  </button>
                                  <button
                                    onClick={() => handleCopyInviteLink(invite)}
                                    className="p-2 rounded-lg text-umber-muted hover:text-clay hover:bg-clay/10 transition-colors"
                                    aria-label={`Copy invite link for ${invite.name}`}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                  </button>
                                  <button
                                    onClick={() => handleRevokeInvite(invite)}
                                    className="p-2 rounded-lg text-umber-muted hover:text-atlas-error-ink hover:bg-atlas-error-bg transition-colors"
                                    aria-label={`Revoke invite for ${invite.name}`}
                                  >
                                    <span className="material-symbols-outlined text-[20px]">cancel</span>
                                  </button>
                                </>
                              )}
                              {invite.status === 'accepted' && (
                                <span className="px-3 py-1 rounded-full bg-atlas-success-bg text-atlas-success-ink font-body font-semibold text-xs">
                                  Joined
                                </span>
                              )}
                              {invite.status === 'expired' && (
                                <button
                                  onClick={() => handleResendInvite(invite)}
                                  className="px-3 py-1 rounded-full border border-ochre/30 text-ochre font-body font-semibold text-xs hover:bg-ochre/10 transition-colors"
                                >
                                  Resend
                                </button>
                              )}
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
              <form onSubmit={handleInviteSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="invite-name" className="font-body font-semibold text-sm text-umber block mb-1.5">Full Name</label>
                    <input
                      id="invite-name"
                      type="text"
                      value={inviteForm.name}
                      onChange={e => setInviteForm({...inviteForm, name: e.target.value})}
                      placeholder="Enter full name"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="invite-email" className="font-body font-semibold text-sm text-umber block mb-1.5">Email</label>
                    <input
                      id="invite-email"
                      type="email"
                      value={inviteForm.email}
                      onChange={e => setInviteForm({...inviteForm, email: e.target.value})}
                      placeholder="name@organisation.org"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="invite-role" className="font-body font-semibold text-sm text-umber block mb-1.5">Role</label>
                    <select
                      id="invite-role"
                      value={inviteForm.role}
                      onChange={e => setInviteForm({...inviteForm, role: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                      required
                    >
                      <option value="">Select role</option>
                      {roles.map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="invite-department" className="font-body font-semibold text-sm text-umber block mb-1.5">Department</label>
                    <select
                      id="invite-department"
                      value={inviteForm.department}
                      onChange={e => setInviteForm({...inviteForm, department: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                      required
                    >
                      <option value="">Select department</option>
                      {departments.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="invite-employee-id" className="font-body font-semibold text-sm text-umber block mb-1.5">Employee ID</label>
                    <input
                      id="invite-employee-id"
                      type="text"
                      value={inviteForm.employeeId}
                      onChange={e => setInviteForm({...inviteForm, employeeId: e.target.value})}
                      placeholder="ASIP-NGO-XXX"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="invite-phone" className="font-body font-semibold text-sm text-umber block mb-1.5">Phone</label>
                    <input
                      id="invite-phone"
                      type="tel"
                      value={inviteForm.phone}
                      onChange={e => setInviteForm({...inviteForm, phone: e.target.value})}
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="invite-location" className="font-body font-semibold text-sm text-umber block mb-1.5">Location</label>
                  <input
                    id="invite-location"
                    type="text"
                    value={inviteForm.location}
                    onChange={e => setInviteForm({...inviteForm, location: e.target.value})}
                    placeholder="City, State"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="invite-send-email"
                    type="checkbox"
                    checked={inviteForm.sendEmail}
                    onChange={e => setInviteForm({...inviteForm, sendEmail: e.target.checked})}
                    className="h-4 w-4 rounded border-sand-border text-clay focus:ring-clay/25 cursor-pointer"
                  />
                  <label htmlFor="invite-send-email" className="font-body text-sm text-umber cursor-pointer">
                    Send invitation email to employee
                  </label>
                </div>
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
                    disabled={inviteLoading}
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
      </main>
      </div>
    </SlideUp>
  );
}

export default AdminEmployeesSplitPage;
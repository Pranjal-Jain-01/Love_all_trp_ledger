import { useState, useEffect } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, Skeleton } from '../../components/animations';

// Admin User Management Page
// NGO Administrator - Table view for managing users across the organisation

export function AdminUsersPage() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [usersLoading, setUsersLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'FIELD_WORKER', message: '' });

  // Mock data for users
  const mockUsers = [
    {
      id: 'USR-001',
      name: 'Priya Nair',
      email: 'priya.nair@sahyadritrust.org',
      role: 'ORG_ADMIN',
      department: 'Administration',
      status: 'active',
      lastLogin: '2026-12-18T14:30:00Z',
      avatar: 'PN',
      phone: '+91 98765 43210',
      joinedDate: '2025-01-15',
    },
    {
      id: 'USR-002',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@sahyadritrust.org',
      role: 'FIELD_COORDINATOR',
      department: 'Field Operations',
      status: 'active',
      lastLogin: '2026-12-19T08:15:00Z',
      avatar: 'RK',
      phone: '+91 98765 43211',
      joinedDate: '2025-06-20',
    },
    {
      id: 'USR-003',
      name: 'Anita Desai',
      email: 'anita.desai@sahyadritrust.org',
      role: 'FINANCE_OFFICER',
      department: 'Finance',
      status: 'active',
      lastLogin: '2026-12-19T09:45:00Z',
      avatar: 'AD',
      phone: '+91 98765 43212',
      joinedDate: '2025-08-10',
    },
    {
      id: 'USR-004',
      name: 'Vikram Patil',
      email: 'vikram.patil@sahyadritrust.org',
      role: 'FIELD_WORKER',
      department: 'Field Operations',
      status: 'pending',
      lastLogin: null,
      avatar: 'VP',
      phone: '+91 98765 43213',
      joinedDate: '2026-08-01',
    },
    {
      id: 'USR-005',
      name: 'Meera Joshi',
      email: 'meera.joshi@sahyadritrust.org',
      role: 'SUPERVISOR',
      department: 'Operations',
      status: 'active',
      lastLogin: '2026-12-19T07:30:00Z',
      avatar: 'MJ',
      phone: '+91 98765 43214',
      joinedDate: '2025-11-05',
    },
    {
      id: 'USR-006',
      name: 'Arjun Deshmukh',
      email: 'arjun.deshmukh@sahyadritrust.org',
      role: 'FIELD_COORDINATOR',
      department: 'Field Operations',
      status: 'active',
      lastLogin: '2026-12-18T16:20:00Z',
      avatar: 'AD2',
      phone: '+91 98765 43215',
      joinedDate: '2026-03-12',
    },
    {
      id: 'USR-007',
      name: 'Sunita Rao',
      email: 'sunita.rao@sahyadritrust.org',
      role: 'FINANCE_OFFICER',
      department: 'Finance',
      status: 'inactive',
      lastLogin: '2026-10-15T10:00:00Z',
      avatar: 'SR',
      phone: '+91 98765 43216',
      joinedDate: '2025-02-28',
    },
    {
      id: 'USR-008',
      name: 'Kiran More',
      email: 'kiran.more@sahyadritrust.org',
      role: 'FIELD_WORKER',
      department: 'Field Operations',
      status: 'active',
      lastLogin: '2026-12-19T06:45:00Z',
      avatar: 'KM',
      phone: '+91 98765 43217',
      joinedDate: '2026-07-01',
    },
  ];

  // Navigation items for Admin sidebar (kept consistent with AdminDashboardPage
  // so the navbar stays visible when navigating to User Management).
  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/field-submissions', label: 'Activities', icon: 'fact_check' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
    { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
    { path: '/finance-dashboard', label: 'Fund Management', icon: 'account_balance_wallet' },
    { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
    { path: '/verifier-dashboard', label: 'Compliance', icon: 'verified_user' },
    { path: '/admin-documents', label: 'Documents', icon: 'description' },
    { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
    { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
    { path: '/admin-analytics', label: 'Analytics', icon: 'analytics' },
    { path: '/admin-settings', label: 'Settings', icon: 'settings' },
  ];

  const userBreadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Users' },
  ];

  const adminUser = { name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' };

  useEffect(() => {
    setTimeout(() => {
      setUsers(mockUsers);
      setUsersLoading(false);
    }, 500);
  }, []);

  const getRoleConfig = (role) => {
    const configs = {
      ORG_ADMIN: { bg: 'bg-primary-container/30', text: 'text-primary', label: 'Org Admin', icon: 'admin_panel_settings' },
      FINANCE_OFFICER: { bg: 'bg-success-container/30', text: 'text-success', label: 'Finance Officer', icon: 'account_balance' },
      FIELD_COORDINATOR: { bg: 'bg-tertiary-container/30', text: 'text-tertiary', label: 'Field Coordinator', icon: 'location_on' },
      SUPERVISOR: { bg: 'bg-secondary-container/30', text: 'text-secondary', label: 'Supervisor', icon: 'supervisor_account' },
      FIELD_WORKER: { bg: 'bg-warning-container/30', text: 'text-warning', label: 'Field Worker', icon: 'person_outline' },
    };
    return configs[role] || { bg: 'bg-surface-container', text: 'text-on-surface-variant', label: role, icon: 'person' };
  };

  const getStatusConfig = (status) => {
    const configs = {
      active: { bg: 'bg-success-container', text: 'text-on-success-container', label: 'Active', icon: 'check_circle' },
      pending: { bg: 'bg-warning-container', text: 'text-on-warning-container', label: 'Pending', icon: 'schedule' },
      inactive: { bg: 'bg-surface-container', text: 'text-on-surface-variant', label: 'Inactive', icon: 'pause_circle' },
    };
    return configs[status] || configs.active;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatJoinedDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredUsers = users.filter((user) => {
    if (activeFilter !== 'all' && user.status !== activeFilter) return false;
    if (roleFilter && user.role !== roleFilter) return false;
    if (statusFilter && user.status !== statusFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query) ||
        user.id.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    console.log('Invite user:', inviteForm);
    alert(`Invitation sent to ${inviteForm.email} as ${inviteForm.role}`);
    setShowInviteModal(false);
    setInviteForm({ email: '', role: 'FIELD_WORKER', message: '' });
  };

  const handleRoleChange = (userId, newRole) => {
    console.log('Change role for', userId, 'to', newRole);
    alert(`Role changed to ${newRole} for user ${userId}`);
  };

  const handleStatusChange = (userId, newStatus) => {
    console.log('Change status for', userId, 'to', newStatus);
    alert(`Status changed to ${newStatus} for user ${userId}`);
  };

  if (usersLoading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/admin-users"
        organisation={{ name: 'Sahyadri Rural Trust' }}
        sidebarTitle="Admin Workspace"
        breadcrumbs={userBreadcrumbs}
        user={adminUser}
      >
        <div className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">User Management</h1>
              <p className="font-body text-body-md text-on-surface-variant">Manage user accounts, roles, and access across your organisation.</p>
            </div>
          </div>
          <div className="p-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col items-center justify-center min-h-[200px]">
            <Skeleton width="40px" height="40px" radius="full" className="mx-auto mb-4" />
            <p className="font-body text-body-md text-on-surface-variant">Loading users...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-users"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={userBreadcrumbs}
      user={adminUser}
    >
      <div className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Stats Summary */}
        <StaggeredList stagger={70} className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Total Users</p>
            <p className="font-headline text-headline-md text-umber mt-1">{users.length}</p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Active</p>
            <p className="font-headline text-headline-md text-success mt-1">
              {users.filter(u => u.status === 'active').length}
            </p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Pending</p>
            <p className="font-headline text-headline-md text-warning mt-1">
              {users.filter(u => u.status === 'pending').length}
            </p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Inactive</p>
            <p className="font-headline text-headline-md text-on-surface-variant mt-1">
              {users.filter(u => u.status === 'inactive').length}
            </p>
          </article>
        </StaggeredList>

        {/* Filters & Search */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="User status filters">
            {['all', 'active', 'pending', 'inactive'].map((filter) => (
              <button
                key={filter}
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-gutter-md py-2 rounded-md font-label text-label-md transition-colors ${
                  activeFilter === filter
                    ? 'bg-primary text-on-primary'
                    : 'text-umber-container/85 hover:bg-umber-hover hover:text-on-umber'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {/* Search & Additional Filters */}
          <div className="flex flex-col md:flex-row gap-gutter-md items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-gutter-sm top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant" aria-hidden="true">search</span>
              <input
                type="search"
                id="user-search"
                placeholder="Search by name, email, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-gutter-md pl-10 py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Search users"
              />
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="role-filter" className="font-label text-label-sm text-on-surface-variant hidden sm:block">Role:</label>
              <select
                id="role-filter"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by role"
              >
                <option value="">All Roles</option>
                <option value="ORG_ADMIN">Org Admin</option>
                <option value="FINANCE_OFFICER">Finance Officer</option>
                <option value="FIELD_COORDINATOR">Field Coordinator</option>
                <option value="SUPERVISOR">Supervisor</option>
                <option value="FIELD_WORKER">Field Worker</option>
              </select>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="status-filter" className="font-label text-label-sm text-on-surface-variant hidden sm:block">Status:</label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </section>

        {/* Users Table */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
          {filteredUsers.length === 0 ? (
            <div className="p-gutter-xl text-center" role="status">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50 mb-4 block" aria-hidden="true">group</span>
              <h3 className="font-title text-title-md text-umber mb-2">No users found</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {searchQuery || activeFilter !== 'all' || roleFilter || statusFilter
                  ? 'Try adjusting your filters or search terms.'
                  : 'No users have been added yet.'}
              </p>
              {(searchQuery || activeFilter !== 'all' || roleFilter || statusFilter) && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setActiveFilter('all'); setRoleFilter(''); setStatusFilter(''); }}
                  className="mt-4 inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" role="grid" aria-label="User list">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider">User</th>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider hidden md:table-cell">Role</th>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider hidden md:table-cell">Department</th>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider hidden lg:table-cell">Status</th>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider hidden lg:table-cell">Last Login</th>
                    <th className="px-gutter-md py-3 text-left font-label text-label-sm text-on-surface-variant uppercase tracking-wider hidden lg:table-cell">Joined</th>
                    <th className="px-gutter-md py-3 text-right font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {filteredUsers.map((user, i) => {
                    const roleConfig = getRoleConfig(user.role);
                    const statusConfig = getStatusConfig(user.status);

                    return (
                      <tr key={user.id} className="hover:bg-surface-container/50 transition-colors animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                        <td className="px-gutter-md py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-umber/10 flex items-center justify-center shrink-0 font-label text-label-md text-umber">
                              {user.avatar}
                            </div>
                            <div className="min-w-0">
                              <p className="font-body text-body-md text-umber font-medium truncate">{user.name}</p>
                              <p className="font-mono text-mono-sm text-on-surface-variant">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-gutter-md py-4 hidden md:table-cell">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded font-mono text-mono-xs ${roleConfig.bg} ${roleConfig.text}`}>
                            <span className="material-symbols-outlined text-[12px]" aria-hidden="true">{roleConfig.icon}</span>
                            {roleConfig.label}
                          </span>
                        </td>
                        <td className="px-gutter-md py-4 hidden md:table-cell">
                          <p className="font-body text-body-sm text-on-surface-variant">{user.department}</p>
                        </td>
                        <td className="px-gutter-md py-4 hidden lg:table-cell">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-xs ${statusConfig.bg} ${statusConfig.text}`}>
                            <span className="material-symbols-outlined text-[12px]" aria-hidden="true">{statusConfig.icon}</span>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-gutter-md py-4 hidden lg:table-cell">
                          <p className="font-mono text-mono-sm text-on-surface-variant">{formatDate(user.lastLogin)}</p>
                        </td>
                        <td className="px-gutter-md py-4 hidden lg:table-cell">
                          <p className="font-mono text-mono-sm text-on-surface-variant">{formatJoinedDate(user.joinedDate)}</p>
                        </td>
                        <td className="px-gutter-md py-4">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user.id, e.target.value)}
                              className="px-2 py-1.5 rounded-md bg-surface-container border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                              aria-label={`Change role for ${user.name}`}
                            >
                              <option value="ORG_ADMIN">Org Admin</option>
                              <option value="FINANCE_OFFICER">Finance Officer</option>
                              <option value="FIELD_COORDINATOR">Field Coordinator</option>
                              <option value="SUPERVISOR">Supervisor</option>
                              <option value="FIELD_WORKER">Field Worker</option>
                            </select>
                            <select
                              value={user.status}
                              onChange={(e) => handleStatusChange(user.id, e.target.value)}
                              className="px-2 py-1.5 rounded-md bg-surface-container border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                              aria-label={`Change status for ${user.name}`}
                            >
                              <option value="active">Active</option>
                              <option value="pending">Pending</option>
                              <option value="inactive">Inactive</option>
                            </select>
                            <button
                              type="button"
                              className="p-2 rounded text-on-surface-variant hover:text-umber hover:bg-surface-container-low cursor-pointer"
                              aria-label={`More options for ${user.name}`}
                            >
                              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">more_vert</span>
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
        </section>

        {/* Invite User Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title">
            <div className="bg-surface-container-lowest border border-outline-variant rounded-lg shadow-xl max-w-md w-full p-gutter-lg">
              <h2 id="invite-modal-title" className="font-headline text-headline-md text-umber mb-4">Invite New User</h2>
              <form onSubmit={handleInviteSubmit} className="space-y-4">
                <div>
                  <label htmlFor="invite-email" className="block font-label text-label-sm text-umber mb-1">Email Address</label>
                  <input
                    type="email"
                    id="invite-email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({...inviteForm, email: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="user@example.org"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label htmlFor="invite-role" className="block font-label text-label-sm text-umber mb-1">Role</label>
                  <select
                    id="invite-role"
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm({...inviteForm, role: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="FIELD_WORKER">Field Worker</option>
                    <option value="FIELD_COORDINATOR">Field Coordinator</option>
                    <option value="SUPERVISOR">Supervisor</option>
                    <option value="FINANCE_OFFICER">Finance Officer</option>
                    <option value="ORG_ADMIN">Org Admin</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="invite-message" className="block font-label text-label-sm text-umber mb-1">Message (Optional)</label>
                  <textarea
                    id="invite-message"
                    value={inviteForm.message}
                    onChange={(e) => setInviteForm({...inviteForm, message: e.target.value})}
                    rows={3}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="Add a personal message to the invitation..."
                  />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowInviteModal(false)}
                    className="px-gutter-md py-2.5 rounded-md border border-outline-variant text-body-sm text-umber hover:bg-surface-container-lowest transition-colors cursor-pointer font-label"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
                    <span>Send Invitation</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        </div>
      </PageLayout>
  );
}

export default AdminUsersPage;
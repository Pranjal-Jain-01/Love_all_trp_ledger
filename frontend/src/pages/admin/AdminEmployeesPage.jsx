import { useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, ScaleIn } from '../../components/animations';

// Admin Employee Management Page
// NGO Administrator - Employee roster with invite panel and status management

export function AdminEmployeesPage() {
  const [showInvitePanel, setShowInvitePanel] = useState(false);
  const [inviteSubmitted, setInviteSubmitted] = useState(false);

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

  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'User Management' },
  ];

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    setInviteSubmitted(true);
  };

  const handleDeactivate = (employeeId) => {
    // In real app: call API to deactivate
    console.log('Deactivate:', employeeId);
  };

  const handleActivate = (employeeId) => {
    // In real app: call API to activate
    console.log('Activate:', employeeId);
  };

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-users"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
      <StaggeredList stagger={90} className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Employee Management</h1>
          <p className="font-body text-body-md text-on-surface-variant">Invite staff, assign workspace roles, manage Employee IDs, and control account activation.</p>
        </div>
        <button
          id="open-invite-btn"
          type="button"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm cursor-pointer self-start"
          onClick={() => { setShowInvitePanel(true); setInviteSubmitted(false); }}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">person_add</span>
          <span>Invite Employee</span>
        </button>
      </div>
      </StaggeredList>

      {/* Invite Employee Panel (Collapsible) */}
      {showInvitePanel && (
        <ScaleIn duration={400} delay={50}>
          <section id="invite-panel" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <h2 className="font-title text-title-md text-umber">Invite New Employee &amp; Assign Role</h2>
              <span className="font-label text-label-sm text-on-surface-variant">SIMULATED INVITATION</span>
            </div>
            <form id="invite-form" className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end" onSubmit={handleInviteSubmit}>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <input
                  type="text"
                  placeholder="e.g. Rohan Kulkarni"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Employee ID</span>
                <input
                  type="text"
                  defaultValue="EMP-042-025"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Assigned Role</span>
                <select className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                  <option>Field Worker</option>
                  <option>Finance Officer</option>
                  <option>Supervisor</option>
                  <option>NGO Administrator</option>
                </select>
              </label>
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer">
                <span>Send Invite</span>
              </button>
            </form>
            <p id="invite-status" role="status" hidden={!inviteSubmitted} className="font-body text-body-sm text-success">Invitation queued for EMP-042-025 (SIMULATED).</p>
          </section>
        </ScaleIn>
      )}

      {/* Employee Roster Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Employee ID</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Name &amp; Email</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Role</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Account Status</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            <tr className="animate-slide-up" style={{ animationDelay: '0ms' }}>
              <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">EMP-042-001</td>
              <td className="px-gutter-md py-3.5">
                <p className="font-body text-body-md text-umber font-medium">Priya Nair</p>
                <p className="font-body text-body-sm text-on-surface-variant">priya.nair@sahyadritrust.org.sim</p>
              </td>
              <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">NGO Administrator</td>
              <td className="px-gutter-md py-3.5"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
              <td className="px-gutter-md py-3.5 text-right">
                <button type="button" className="font-label text-label-md text-primary hover:underline cursor-pointer">View Details</button>
              </td>
            </tr>
            <tr className="animate-slide-up" style={{ animationDelay: '50ms' }}>
              <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">EMP-042-008</td>
              <td className="px-gutter-md py-3.5">
                <p className="font-body text-body-md text-umber font-medium">Arjun Deshmukh</p>
                <p className="font-body text-body-sm text-on-surface-variant">arjun.d@sahyadritrust.org.sim</p>
              </td>
              <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">Finance Officer</td>
              <td className="px-gutter-md py-3.5"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
              <td className="px-gutter-md py-3.5 text-right">
                <button type="button" onClick={() => handleDeactivate('EMP-042-008')} className="toggle-status-btn font-label text-label-md text-error hover:underline cursor-pointer">Deactivate</button>
              </td>
            </tr>
            <tr className="animate-slide-up" style={{ animationDelay: '100ms' }}>
              <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">EMP-042-014</td>
              <td className="px-gutter-md py-3.5">
                <p className="font-body text-body-md text-umber font-medium">Meera Joshi</p>
                <p className="font-body text-body-sm text-on-surface-variant">meera.j@sahyadritrust.org.sim</p>
              </td>
              <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">Supervisor</td>
              <td className="px-gutter-md py-3.5"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
              <td className="px-gutter-md py-3.5 text-right">
                <button type="button" onClick={() => handleDeactivate('EMP-042-014')} className="toggle-status-btn font-label text-label-md text-error hover:underline cursor-pointer">Deactivate</button>
              </td>
            </tr>
            <tr className="animate-slide-up" style={{ animationDelay: '150ms' }}>
              <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">EMP-042-019</td>
              <td className="px-gutter-md py-3.5">
                <p className="font-body text-body-md text-umber font-medium">Vikram Patil</p>
                <p className="font-body text-body-sm text-on-surface-variant">vikram.p@sahyadritrust.org.sim</p>
              </td>
              <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">Field Worker</td>
              <td className="px-gutter-md py-3.5"><span className="px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">Inactive</span></td>
              <td className="px-gutter-md py-3.5 text-right">
                <button type="button" onClick={() => handleActivate('EMP-042-019')} className="toggle-status-btn font-label text-label-md text-primary hover:underline cursor-pointer">Activate</button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </PageLayout>
  );
}

export default AdminEmployeesPage;
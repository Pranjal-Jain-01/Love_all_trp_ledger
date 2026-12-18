import { useState } from 'react';

// Admin Employee Management Page
// NGO Administrator - Employee roster with invite panel and status management

export function AdminEmployeesPage() {
  const [showInvitePanel, setShowInvitePanel] = useState(false);
  const [inviteSubmitted, setInviteSubmitted] = useState(false);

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
    <div className="min-h-[1024px] flex bg-surface text-on-surface font-body antialiased">
      {/* Persistent Deep Umber Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-[1024px] border-r border-umber-hover">
        <div className="flex flex-col">
          <div className="h-16 px-gutter-lg flex items-center gap-gutter-sm border-b border-on-umber/10">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px] text-on-primary">account_balance</span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-umber leading-tight truncate">LoveAll Ledger</span>
              <span className="font-label text-label-sm text-umber-container/70">ASIP · Atria Foundation</span>
            </div>
          </div>
          <div className="px-gutter-md py-gutter-md">
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">NGO Administrator</p>
            <nav aria-label="NGO Administrator navigation" className="flex flex-col gap-1">
              <a href="/admin-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Admin Dashboard</span>
              </a>
              <a href="/admin-org-profile" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">corporate_fare</span>
                <span>Organisation Profile</span>
              </a>
              <a href="/admin-employees" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">group</span>
                <span>Employee Management</span>
              </a>
              <span className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 font-label text-label-md cursor-default">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">description</span>
                  <span>Registration Documents</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">2</span>
              </span>
              <a href="/admin-programmes" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">folder_open</span>
                <span>Programme Management</span>
              </a>
              <a href="/admin-assignments" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">assignment_ind</span>
                <span>Employee Assignments</span>
              </a>
            </nav>
          </div>
        </div>
        <div className="p-gutter-md border-t border-on-umber/10 flex flex-col gap-gutter-sm">
          <div className="px-gutter-sm py-2 rounded bg-umber-hover/70">
            <p className="font-label text-label-sm text-umber-container/70">Active Organisation</p>
            <p className="font-label text-label-md text-on-umber truncate">Sahyadri Rural Trust</p>
          </div>
          <a href="/" className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Switch Role / Sign Out</span>
          </a>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
            <a href="/admin-dashboard" className="text-on-surface-variant hover:text-primary hidden sm:inline">NGO Admin</a>
            <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
            <span className="font-label text-label-lg text-umber truncate">Employee Management</span>
          </nav>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">PN</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Priya Nair</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">NGO Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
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

          {/* Invite Employee Panel (Collapsible) */}
          {showInvitePanel && (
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
                <tr>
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
                <tr>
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
                <tr>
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
                <tr>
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
        </main>
      </div>
    </div>
  );
}

export default AdminEmployeesPage;
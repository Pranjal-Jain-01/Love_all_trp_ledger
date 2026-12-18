import { useState } from 'react';

// Admin Dashboard Page - NGO Administrator
// Organisation overview with KPI cards, programme activity, recent activity, quick actions

export function AdminDashboardPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // KPI Cards data
  const kpiCards = [
    {
      label: 'Organisation Status',
      icon: 'verified_user',
      iconColor: 'text-warning',
      value: (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
          Pending Verification
        </span>
      ),
      detail: 'CSR-1 &amp; 12AB awaiting ASIP review',
      detailColor: 'text-on-surface-variant'
    },
    {
      label: 'Total Employees',
      icon: 'groups',
      iconColor: 'text-primary',
      value: (
        <p className="font-display text-headline-lg text-umber tabular-nums">24</p>
      ),
      detail: '21 Active · 3 Deactivated',
      detailColor: 'text-on-surface-variant'
    },
    {
      label: 'Active Programmes',
      icon: 'folder_open',
      iconColor: 'text-primary',
      value: (
        <p className="font-display text-headline-lg text-umber tabular-nums">7</p>
      ),
      detail: 'Across all 5 purpose categories',
      detailColor: 'text-on-surface-variant'
    },
    {
      label: 'Pending Document Verifications',
      icon: 'assignment_late',
      iconColor: 'text-error',
      value: (
        <p className="font-display text-headline-lg text-umber tabular-nums">2</p>
      ),
      detail: (
        <a href="/admin-documents" className="font-label text-label-md text-primary hover:underline">Inspect Certificates →</a>
      ),
      detailColor: 'text-primary'
    }
  ];

  // Programme activity data
  const programmes = [
    { name: 'Mid-Day Nutrition Drive', category: 'FOOD', budget: 'INR 14,50,000', status: 'Active', statusClass: 'bg-success-container text-on-success-container' },
    { name: 'Rural STEM Bridge Labs', category: 'EDUCATION', budget: 'INR 18,20,000', status: 'Active', statusClass: 'bg-success-container text-on-success-container' },
    { name: 'Mobile Maternal Clinics', category: 'HEALTHCARE', budget: 'INR 22,00,000', status: 'Active', statusClass: 'bg-success-container text-on-success-container' },
    { name: 'Western Ghats Reforestation', category: 'BIO_DIVERSITY', budget: 'INR 9,80,000', status: 'Planned', statusClass: 'bg-warning-container text-on-warning-container' }
  ];

  // Recent activity
  const recentActivity = [
    { type: 'bg-warning', text: '12AB renewal uploaded for ASIP review', meta: '14 Dec 2026 · Priya Nair' },
    { type: 'bg-success', text: 'Assigned 3 Field Workers to Rural STEM Bridge', meta: '12 Dec 2026 · Priya Nair' },
    { type: 'bg-error', text: 'CSR-1 certificate rejected (illegible seal)', meta: '10 Dec 2026 · ASIP Compliance' }
  ];

  return (
    <div className="min-h-[1024px] flex bg-surface text-on-surface font-body antialiased">
      {/* Persistent Deep Umber Sidebar */}
      <aside id="app-sidebar" className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-[1024px] border-r border-umber-hover">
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
              <a href="/admin-dashboard" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Admin Dashboard</span>
              </a>
              <a href="/admin-org-profile" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">corporate_fare</span>
                <span>Organisation Profile</span>
              </a>
              <a href="/admin-employees" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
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

      {/* Mobile Slide-Over Drawer */}
      <div id="mobile-drawer" hidden={!isMobileMenuOpen} className="fixed inset-0 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
        <div className="fixed inset-0 bg-umber/60" onClick={(e) => e.stopPropagation()} />
        <aside className="relative w-[260px] max-w-[85vw] h-full bg-umber text-on-umber flex flex-col justify-between z-50" onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-col">
            <div className="h-16 px-gutter-md flex items-center justify-between border-b border-on-umber/10">
              <span className="font-title text-title-md text-on-umber">LoveAll Ledger</span>
              <button type="button" aria-label="Close navigation menu" className="p-1.5 rounded text-umber-container hover:bg-umber-hover cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <nav aria-label="Mobile NGO Administrator navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a href="/admin-dashboard" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Admin Dashboard</a>
              <a href="/admin-org-profile" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Organisation Profile</a>
              <a href="/admin-employees" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Employee Management</a>
              <span className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 font-label text-label-md cursor-default">Registration Documents</span>
              <a href="/admin-programmes" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Programme Management</a>
              <a href="/admin-assignments" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Employee Assignments</a>
            </nav>
          </div>
        </aside>
      </div>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button id="mobile-menu-btn" type="button" aria-label="Open navigation menu" className="lg:hidden p-2 rounded text-on-surface hover:bg-surface-container-low cursor-pointer" onClick={() => setIsMobileMenuOpen(true)}>
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
              <span className="text-on-surface-variant hidden sm:inline">NGO Admin</span>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              <span className="font-label text-label-lg text-umber truncate">Admin Dashboard</span>
            </nav>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
            <button type="button" aria-label="Notifications" className="relative p-2 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low cursor-pointer">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" aria-hidden="true"></span>
            </button>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">PN</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Priya Nair</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">NGO Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {/* Page Title & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-umber">Organisation Overview</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Sahyadri Rural Development Trust (ASIP-NGO-042 · SIMULATED) · Monitor compliance, staff, and active programmes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <a href="/admin-employees" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-md hover:bg-surface-container-low transition-colors">
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">person_add</span>
                <span>Invite Employee</span>
              </a>
              <a href="/admin-programmes" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
                <span>Create Programme</span>
              </a>
            </div>
          </div>

          {/* 4 Summary KPI Cards */}
          <section aria-label="Organisation metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            {kpiCards.map((card, i) => (
              <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-on-surface-variant">{card.label}</span>
                  <span className={`material-symbols-outlined text-[20px] ${card.iconColor}`} aria-hidden="true">{card.icon}</span>
                </div>
                <div className="pt-1">
                  {card.value}
                </div>
                <p className={`font-body text-body-sm ${card.detailColor} pt-1`}>{card.detail}</p>
              </article>
            ))}
          </section>

          {/* Programme Activity Overview + Recent Organisation Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            {/* Programme Activity Overview (2 cols) */}
            <section className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <div>
                  <h2 className="font-title text-title-lg text-umber">Programme Activity Overview</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Approved budgets (SIMULATED) and staff coverage by purpose category</p>
                </div>
                <a href="/admin-programmes" className="font-label text-label-md text-primary hover:underline">View All</a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant">Programme</th>
                      <th scope="col" className="px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant">Category</th>
                      <th scope="col" className="px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant">Budget (SIMULATED)</th>
                      <th scope="col" className="px-gutter-md py-2.5 font-label text-label-md text-on-surface-variant">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {programmes.map((prog, i) => (
                      <tr key={i}>
                        <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">{prog.name}</td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">{prog.category}</td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">{prog.budget}</td>
                        <td className="px-gutter-md py-3"><span className={`px-2.5 py-0.5 rounded-full ${prog.statusClass} font-label text-label-sm`}>{prog.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Organisation Activity & Quick Actions */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-lg text-umber border-b border-outline-variant pb-gutter-sm">Recent Organisation Activity</h2>
              <ul className="flex flex-col gap-gutter-md">
                {recentActivity.map((activity, i) => (
                  <li key={i} className="flex items-start gap-gutter-sm">
                    <span className={`w-2 h-2 rounded-full ${activity.type} mt-2 shrink-0`} aria-hidden="true"></span>
                    <div className="flex flex-col">
                      <span className="font-body text-body-md text-umber">{activity.text}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">{activity.meta}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-xs mt-auto">
                <p className="font-label text-label-md text-on-surface-variant">Quick Actions</p>
                <a href="/admin-documents" className="flex items-center justify-between px-gutter-md py-2.5 rounded bg-surface-container-low hover:bg-surface-container text-umber font-label text-label-md transition-colors">
                  <span>Upload CSR-1 Re-submission</span>
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">arrow_forward</span>
                </a>
                <a href="/admin-assignments" className="flex items-center justify-between px-gutter-md py-2.5 rounded bg-surface-container-low hover:bg-surface-container text-umber font-label text-label-md transition-colors">
                  <span>Assign Staff to Programmes</span>
                  <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">arrow_forward</span>
                </a>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboardPage;
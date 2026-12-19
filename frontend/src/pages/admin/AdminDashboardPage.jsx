import { PageLayout } from '../../components/layout/PageLayout';

// Admin Dashboard Page - NGO Administrator
// Organisation overview with KPI cards, programme activity, recent activity, quick actions

export function AdminDashboardPage() {
  // Navigation items for Admin sidebar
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

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Admin Dashboard' },
  ];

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
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-dashboard"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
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
    </PageLayout>
  );
}

export default AdminDashboardPage;
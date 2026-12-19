import { PageLayout } from '../../components/layout/PageLayout';

export function FieldDashboardPage() {
  // Navigation items for Field Worker sidebar
  const fieldNavigationItems = [
    { path: '/field-dashboard', label: 'Field Dashboard', icon: 'dashboard' },
    { path: '/field-submit-activity', label: 'Submit Activity Record', icon: 'add_task' },
    {
      path: '/field-submissions',
      label: 'My Submissions',
      icon: 'fact_check',
      badge: '1',
      badgeClass: 'bg-error-container text-on-error-container'
    }
  ];

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Field Worker', href: '/field-dashboard' },
    { label: 'Field Dashboard' },
  ];

  // Mock data for status summary cards
  const statusCards = [
    {
      label: 'Supervisor Verified (SIMULATED)',
      value: '12',
      detail: 'Activities cleared this quarter',
      icon: 'verified',
      iconColor: 'text-success',
      valueColor: 'text-success'
    },
    {
      label: 'Pending Supervisor Review',
      value: '3',
      detail: "Awaiting Meera Joshi's sign-off",
      icon: 'hourglass_empty',
      iconColor: 'text-umber',
      valueColor: 'text-umber'
    },
    {
      label: 'Revision Requested',
      value: '1',
      detail: 'Requires updated attendance log',
      icon: 'edit_note',
      iconColor: 'text-error',
      valueColor: 'text-error'
    }
  ];

  // Mock assigned programmes
  const assignedProgrammes = [
    {
      id: 'PRG-EDU-02',
      category: 'EDUCATION',
      name: 'Rural STEM Bridge Labs',
      description: 'Responsibility: District school science kit delivery, teacher orientation photos, and attendance sheets.',
      status: 'Assigned',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'PRG-FOD-01',
      category: 'FOOD',
      name: 'Mid-Day Nutrition Drive',
      description: 'Responsibility: Weekly ration dispatch verification and school kitchen meal distribution logs.',
      status: 'Assigned',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  // Mock recent submissions
  const recentSubmissions = [
    {
      id: 'ACT-2026-104',
      programme: 'PRG-EDU-02',
      title: 'Solar Science Kit Handover — Velhe ZP School',
      date: '15 Dec 2026',
      status: 'Pending Supervisor',
      statusClass: 'bg-warning-container text-on-warning-container'
    },
    {
      id: 'ACT-2026-098',
      programme: 'PRG-FOD-01',
      title: 'Mid-Day Meal Grain Dispatch — Mulshi Cluster',
      date: '11 Dec 2026',
      status: 'Revision Requested',
      statusClass: 'bg-error-container text-on-error-container'
    },
    {
      id: 'ACT-2026-092',
      programme: 'PRG-EDU-02',
      title: 'Teacher STEM Orientation Workshop',
      date: '06 Dec 2026',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  return (
    <PageLayout
      navigationItems={fieldNavigationItems}
      activeRoute="/field-dashboard"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Field Worker"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Vikram Patil', role: 'Field Worker', initials: 'VP' }}
      showSearch={false}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-umber">Field Worker Workspace</h1>
          <p className="font-body text-body-md text-on-surface-variant">Log programme delivery activities, attach geo-tagged evidence, and track supervisor verification.</p>
        </div>
        <a href="/field-submit-activity" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm self-start">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
          <span>New Activity Record</span>
        </a>
      </div>

      {/* 3 Status Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        {statusCards.map((card, i) => (
          <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface-variant">{card.label}</span>
            <p className={`font-headline text-headline-md ${card.valueColor} tabular-nums`}>{card.value}</p>
            <span className="font-body text-body-sm text-on-surface-variant">{card.detail}</span>
          </article>
        ))}
      </section>

      {/* Assigned Programmes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {assignedProgrammes.map((prog, i) => (
          <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-mono text-mono-sm text-primary">{prog.id} · {prog.category}</span>
              <span className={`px-2.5 py-0.5 rounded-full ${prog.statusClass} font-label text-label-sm`}>{prog.status}</span>
            </div>
            <h2 className="font-title text-title-md text-umber">{prog.name}</h2>
            <p className="font-body text-body-sm text-on-surface-variant">{prog.description}</p>
          </article>
        ))}
      </section>

      {/* Recent Submissions Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-md text-umber">Recent Field Submissions</h2>
          <a href="/field-submissions" className="font-label text-label-md text-primary hover:underline">View All Submissions →</a>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Activity ID</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Activity Title</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Date</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {recentSubmissions.map((sub, i) => (
              <tr key={i}>
                <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">{sub.id}</td>
                <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{sub.programme}</td>
                <td className="px-gutter-md py-3.5 font-body text-body-md text-umber font-medium">{sub.title}</td>
                <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">{sub.date}</td>
                <td className="px-gutter-md py-3.5"><span className={`px-2.5 py-0.5 rounded-full ${sub.statusClass} font-label text-label-sm`}>{sub.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </PageLayout>
  );
}

export default FieldDashboardPage;
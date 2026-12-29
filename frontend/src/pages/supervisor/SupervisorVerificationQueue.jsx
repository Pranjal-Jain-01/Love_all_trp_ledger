import { StaggeredList } from '../../components/animations';
import { PageLayout } from '../../components/layout/PageLayout';
import { routes } from '../../routes';

// Supervisor Verification Queue
// Review submitted field worker activities, inspect supporting evidence,
// and record verification sign-off.
//
// Queue data is simulated for the prototype. Wire the table to the backend
// GET /api/prototype-ledger/meal-records?approvalState=pending endpoint
// (or the activity review endpoint) to load real pending records.

const VERIFICATION_STATS = [
  {
    label: 'Pending Verification (simulated)',
    value: '3',
    color: 'text-warning',
    detail: 'Awaiting supervisor sign-off',
  },
  {
    label: 'Verified This Quarter',
    value: '18',
    color: 'text-success',
    detail: 'Eligible for ASIP audit sampling',
  },
  {
    label: 'Revision Requested',
    value: '1',
    color: 'text-error',
    detail: 'Returned to field worker',
  },
];

const QUEUE_ITEMS = [
  {
    id: 'ACT-2026-104',
    workerName: 'Vikram Patil',
    workerId: 'EMP-042-019',
    programme: 'Solar Science Kit Handover — Velhe ZP School',
    programmeRef: 'PRG-EDU-02 · 15 Dec 2026',
    evidence: '3 Files',
    status: 'Pending Review',
    statusColor: 'bg-warning-container text-on-warning-container',
    actionLabel: 'Inspect & Verify',
    actionHref: `${routes.supervisor.queue}?record=ACT-2026-104`,
    actionPrimary: true,
  },
  {
    id: 'ACT-2026-098',
    workerName: 'Vikram Patil',
    workerId: 'EMP-042-019',
    programme: 'Mid-Day Meal Grain Dispatch — Mulshi Cluster',
    programmeRef: 'PRG-FOD-01 · 11 Dec 2026',
    evidence: '2 Files',
    status: 'Revision Requested',
    statusColor: 'bg-error-container text-on-error-container',
    actionLabel: 'View Record',
    actionHref: `${routes.supervisor.queue}?record=ACT-2026-098`,
    actionPrimary: false,
  },
  {
    id: 'ACT-2026-092',
    workerName: 'Vikram Patil',
    workerId: 'EMP-042-019',
    programme: 'Teacher STEM Orientation Workshop',
    programmeRef: 'PRG-EDU-02 · 06 Dec 2026',
    evidence: '4 Files',
    status: 'Verified',
    statusColor: 'bg-success-container text-on-success-container',
    actionLabel: 'View Record',
    actionHref: `${routes.supervisor.queue}?record=ACT-2026-092`,
    actionPrimary: false,
  },
];

export function SupervisorVerificationQueue() {
  const navigationItems = [
    { path: routes.supervisor.queue, label: 'Verification Queue', icon: 'pending_actions' },
    { path: '/admin-dashboard', label: 'Admin Dashboard', icon: 'dashboard' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
    { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
    { path: '/admin-settings', label: 'Settings', icon: 'settings' },
  ];

  const breadcrumbs = [
    { label: 'Supervisor', href: routes.supervisor.queue },
    { label: 'Verification Queue' },
  ];

  return (
    <PageLayout
      navigationItems={navigationItems}
      activeRoute={routes.supervisor.queue}
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Supervisor Workspace"
      sidebarLogo="verified_user"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Meera Joshi', role: 'Supervisor', initials: 'MJ' }}
      showSearch={false}
      profileMenuItems={[
        { href: '/admin-org-profile', label: 'Organisation Profile' },
        { href: '/admin-settings', label: 'Platform Settings' },
        { href: '/', label: 'Sign Out' },
      ]}
    >
      <div className="flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-umber">Supervisor Verification Queue</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Review submitted field worker activities, inspect supporting evidence, and record verification sign-off.
          </p>
        </div>

        {/* Summary metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <StaggeredList stagger={70} className="contents">
            {VERIFICATION_STATS.map((stat, i) => (
              <article
                key={i}
                className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1"
              >
                <span className="font-label text-label-md text-on-surface-variant">{stat.label}</span>
                <p className={`font-headline text-headline-md ${stat.color} tabular-nums`}>{stat.value}</p>
                <span className="font-body text-body-sm text-on-surface-variant">{stat.detail}</span>
              </article>
            ))}
          </StaggeredList>
        </section>

        {/* Queue table */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Activity ID</th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Field Worker</th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme &amp; Activity</th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Evidence</th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              <StaggeredList stagger={50} className="contents">
                {QUEUE_ITEMS.map((item, i) => (
                  <tr
                    key={item.id}
                    className="hover:bg-surface-container-low/50 transition-colors"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{item.id}</td>
                    <td className="px-gutter-md py-3.5">
                      <p className="font-body text-body-md text-umber font-medium">{item.workerName}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">{item.workerId}</p>
                    </td>
                    <td className="px-gutter-md py-3.5">
                      <p className="font-body text-body-md text-umber font-medium">{item.programme}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">{item.programmeRef}</p>
                    </td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{item.evidence}</td>
                    <td className="px-gutter-md py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full ${item.statusColor} font-label text-label-sm`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                      <a
                        href={item.actionHref}
                        className={`font-label text-label-md hover:underline transition-colors ${
                          item.actionPrimary ? 'text-primary' : 'text-on-surface-variant/70'
                        }`}
                      >
                        {item.actionLabel}
                      </a>
                    </td>
                  </tr>
                ))}
              </StaggeredList>
            </tbody>
          </table>
        </section>

        <div className="mt-gutter-md p-gutter-md rounded-md bg-surface-container-low border border-outline-variant/50">
          <p className="font-body text-body-sm text-on-surface-variant/70">
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant/50" aria-hidden="true">info</span>{' '}
            Queue data is simulated for the prototype. Connect this page to{' '}
            <code className="font-mono text-mono-sm text-umber">GET /api/prototype-ledger/meal-records?approvalState=pending</code>{' '}
            to load real pending records from the backend.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}

export default SupervisorVerificationQueue;
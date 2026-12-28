import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList } from '../../components/animations';

export function FinanceDashboardPage() {
  // Navigation items for Finance Officer sidebar
  const financeNavigationItems = [
    { path: '/finance-dashboard', label: 'Finance Dashboard', icon: 'dashboard' },
    { path: '/finance-contributions', label: 'Incoming Contributions', icon: 'savings' },
    {
      path: '/finance-transfers',
      label: 'Allocations & Transfers',
      icon: 'swap_horiz',
      badge: '1',
      badgeClass: 'bg-warning-container text-on-warning-container'
    }
  ];

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Finance Officer', href: '/finance-dashboard' },
    { label: 'Finance Dashboard' },
  ];

  const kpis = [
    {
      label: 'Total Funds Received (SIMULATED)',
      value: 'INR 42,50,000',
      icon: 'savings',
      iconColor: 'text-primary',
      detail: 'Across 5 verified grants',
      detailColor: 'text-success'
    },
    {
      label: 'Allocated to Programmes',
      value: 'INR 35,80,000',
      icon: 'payments',
      iconColor: 'text-umber',
      detail: '84.2% of received pool',
      detailColor: 'text-on-surface-variant'
    },
    {
      label: 'Disbursed Transfers',
      value: 'INR 24,15,000',
      icon: 'receipt_long',
      iconColor: 'text-umber',
      detail: '14 settled vouchers',
      detailColor: 'text-on-surface-variant'
    },
    {
      label: 'Unallocated Pool Balance',
      value: 'INR 6,70,000',
      icon: 'account_balance_wallet',
      iconColor: 'text-primary',
      detail: 'Available for allocation',
      detailColor: 'text-on-surface-variant'
    }
  ];

  const incomingContributions = [
    {
      id: 'CNT-2026-088',
      name: 'Atria Civic Education Grant',
      pool: 'CNT-2026-088 · EDUCATION',
      amount: 'INR 15,00,000',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'CNT-2026-091',
      name: 'Sahyadri Nutrition Endowment',
      pool: 'CNT-2026-091 · FOOD',
      amount: 'INR 12,50,000',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'CNT-2026-094',
      name: 'Western Ghats Ecology Fund',
      pool: 'CNT-2026-094 · BIO_DIVERSITY',
      amount: 'INR 8,00,000',
      status: 'Pending Settlement',
      statusClass: 'bg-warning-container text-on-warning-container'
    }
  ];

  const outgoingTransfers = [
    {
      id: 'TRF-2026-412',
      name: 'Solar Science Kit Supplier (SIMULATED)',
      pool: 'TRF-2026-412 · PRG-EDU-02',
      amount: 'INR 4,80,000',
      status: 'Disbursed',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'TRF-2026-415',
      name: 'District Grain Co-op Vendor (SIMULATED)',
      pool: 'TRF-2026-415 · PRG-FOD-01',
      amount: 'INR 3,15,000',
      status: 'Pending Approval',
      statusClass: 'bg-warning-container text-on-warning-container'
    },
    {
      id: 'TRF-2026-409',
      name: 'Field Logistics & Fuel Reimbursement',
      pool: 'TRF-2026-409 · PRG-OPS-05',
      amount: 'INR 1,20,000',
      status: 'Disbursed',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  return (
    <PageLayout
      navigationItems={financeNavigationItems}
      activeRoute="/finance-dashboard"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Finance Officer"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Arjun Deshmukh', role: 'Finance Officer', initials: 'AD' }}
      showSearch={false}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-umber">Finance Officer Overview</h1>
          <p className="font-body text-body-md text-on-surface-variant">Monitor incoming charitable contributions, category pool balances, and outgoing programme transfers.</p>
        </div>
        <a href="/finance-transfers" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm self-start">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_card</span>
          <span>Record Outgoing Transfer</span>
        </a>
      </div>

      {/* 4 Top Ledger Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <StaggeredList stagger={70}>
          {kpis.map((kpi, i) => (
            <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1">
              <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
              <p className="font-headline text-headline-md text-umber tabular-nums">{kpi.value}</p>
              <span className={`font-body text-body-sm ${kpi.detailColor}`}>{kpi.detail}</span>
            </article>
          ))}
        </StaggeredList>
      </section>

      {/* Two-Column Ledger Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {/* Recent Incoming Contributions */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
          <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-umber">Recent Incoming Contributions</h2>
            <a href="/finance-contributions" className="font-label text-label-md text-primary hover:underline">View All Pools →</a>
          </div>
          <div className="divide-y divide-outline-variant">
            <StaggeredList stagger={50}>
              {incomingContributions.map((c, i) => (
                <div key={i} className="px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-sm">
                  <div>
                    <p className="font-body text-body-md text-umber font-medium">{c.name}</p>
                    <p className="font-mono text-mono-sm text-on-surface-variant">{c.pool}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-mono-sm text-umber tabular-nums">{c.amount}</p>
                    <span className={`px-2 py-0.5 rounded-full ${c.statusClass} font-label text-label-sm`}>{c.status}</span>
                  </div>
                </div>
              ))}
            </StaggeredList>
          </div>
        </section>

        {/* Recent Outgoing Transfers */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
          <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-umber">Recent Outgoing Transfers</h2>
            <a href="/finance-transfers" className="font-label text-label-md text-primary hover:underline">Manage Transfers →</a>
          </div>
          <div className="divide-y divide-outline-variant">
            <StaggeredList stagger={50}>
              {outgoingTransfers.map((t, i) => (
                <div key={i} className="px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-sm">
                  <div>
                    <p className="font-body text-body-md text-umber font-medium">{t.name}</p>
                    <p className="font-mono text-mono-sm text-on-surface-variant">{t.pool}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-mono-sm text-umber tabular-nums">{t.amount}</p>
                    <span className={`px-2 py-0.5 rounded-full ${t.statusClass} font-label text-label-sm`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </StaggeredList>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}

export default FinanceDashboardPage;
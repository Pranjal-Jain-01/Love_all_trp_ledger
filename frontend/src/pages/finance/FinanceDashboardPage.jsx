import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function FinanceDashboardPage() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {/* Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-screen border-r border-umber-hover">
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
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">Finance Officer</p>
            <nav aria-label="Finance Officer navigation" className="flex flex-col gap-1">
              <a href="/finance-dashboard" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Finance Dashboard</span>
              </a>
              <a href="/finance-contributions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">savings</span>
                <span>Incoming Contributions</span>
              </a>
              <a href="/finance-transfers" className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">swap_horiz</span>
                  <span>Allocations & Transfers</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">1</span>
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
            <nav aria-label="Mobile Finance Officer navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a href="/finance-dashboard" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Finance Dashboard</a>
              <a href="/finance-contributions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Incoming Contributions</a>
              <a href="/finance-transfers" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Allocations & Transfers</a>
            </nav>
          </div>
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button type="button" aria-label="Open navigation menu" className="lg:hidden p-2 -ml-2 rounded-md text-umber hover:bg-surface-container-low cursor-pointer" onClick={() => setIsMobileMenuOpen(true)}>
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
              <span className="text-on-surface-variant hidden sm:inline">Finance Officer</span>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              <span className="font-label text-label-lg text-umber truncate">Finance Dashboard</span>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">AD</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Arjun Deshmukh</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">Finance Officer</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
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
            {kpis.map((kpi, i) => (
              <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
                <p className="font-headline text-headline-md text-umber tabular-nums">{kpi.value}</p>
                <span className={`font-body text-body-sm ${kpi.detailColor}`}>{kpi.detail}</span>
              </article>
            ))}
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
              </div>
            </section>

            {/* Recent Outgoing Transfers */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
              <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-umber">Recent Outgoing Transfers</h2>
                <a href="/finance-transfers" className="font-label text-label-md text-primary hover:underline">Manage Transfers →</a>
              </div>
              <div className="divide-y divide-outline-variant">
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
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default FinanceDashboardPage;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function FinanceContributionsPage() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pools = [
    {
      id: 'EDUCATION',
      label: 'EDUCATION',
      total: 'INR 15,00,000',
      available: 'INR 2,10,000',
      color: 'text-primary'
    },
    {
      id: 'FOOD',
      label: 'FOOD',
      total: 'INR 12,50,000',
      available: 'INR 1,80,000',
      color: 'text-primary'
    },
    {
      id: 'BIO_DIVERSITY',
      label: 'BIO_DIVERSITY',
      total: 'INR 8,00,000',
      available: 'INR 1,50,000',
      color: 'text-primary'
    },
    {
      id: 'HEALTHCARE',
      label: 'HEALTHCARE',
      total: 'INR 4,00,000',
      available: 'INR 90,000',
      color: 'text-primary'
    },
    {
      id: 'OPERATIONS',
      label: 'OPERATIONS',
      total: 'INR 3,00,000',
      available: 'INR 40,000',
      color: 'text-primary'
    }
  ];

  const contributions = [
    {
      id: 'CNT-2026-088',
      donor: 'Atria Civic Education Grant',
      pool: 'EDUCATION',
      amount: 'INR 15,00,000',
      date: '18 Nov 2026',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'CNT-2026-091',
      donor: 'Sahyadri Nutrition Endowment',
      pool: 'FOOD',
      amount: 'INR 12,50,000',
      date: '02 Dec 2026',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'CNT-2026-094',
      donor: 'Western Ghats Ecology Fund',
      pool: 'BIO_DIVERSITY',
      amount: 'INR 8,00,000',
      date: '14 Dec 2026',
      status: 'Pending Settlement',
      statusClass: 'bg-warning-container text-on-warning-container'
    },
    {
      id: 'CNT-2026-095',
      donor: 'Rural Maternal Care CSR Pool',
      pool: 'HEALTHCARE',
      amount: 'INR 4,00,000',
      date: '15 Dec 2026',
      status: 'Verified',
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
              <a href="/finance-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Finance Dashboard</span>
              </a>
              <a href="/finance-contributions" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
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
              <a href="/finance-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Finance Dashboard</a>
              <a href="/finance-contributions" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Incoming Contributions</a>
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
              <a href="/finance-dashboard" className="text-on-surface-variant hover:text-primary hidden sm:inline">Finance Officer</a>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              <span className="font-label text-label-lg text-umber truncate">Incoming Contributions</span>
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
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Incoming Contributions &amp; Pool Balances</h1>
            <p className="font-body text-body-md text-on-surface-variant">Track charitable inflows across the five ASIP purpose pools and verify settlement status.</p>
          </div>

          {/* 5 Purpose Category Pools */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
            {pools.map((pool, i) => (
              <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-1">
                <span className={`font-mono text-mono-sm ${pool.color}`}>{pool.label}</span>
                <p className="font-title text-title-md text-umber tabular-nums">{pool.total}</p>
                <span className="font-body text-body-sm text-on-surface-variant">Available: {pool.available}</span>
              </article>
            ))}
          </section>

          {/* Contributions Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Contribution ID</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Donor / Grant Source (SIMULATED)</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Purpose Pool</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Amount (INR)</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Received Date</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {contributions.map((c, i) => (
                  <tr key={i}>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">{c.id}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-umber font-medium">{c.donor}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{c.pool}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{c.amount}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">{c.date}</td>
                    <td className="px-gutter-md py-3.5"><span className={`px-2.5 py-0.5 rounded-full ${c.statusClass} font-label text-label-sm`}>{c.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      </div>
    </div>
  );
}

export default FinanceContributionsPage;
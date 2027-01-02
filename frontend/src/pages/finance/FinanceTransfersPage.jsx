import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SlideUp, ScaleIn } from '../../components/animations';

export function FinanceTransfersPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [showSaved, setShowSaved] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  const transfers = [
    {
      id: 'TRF-2026-415',
      programme: 'PRG-FOD-01',
      payee: 'District Grain Co-op Vendor',
      amount: 'INR 3,15,000',
      status: 'Pending Approval',
      statusClass: 'bg-warning-container text-on-warning-container'
    },
    {
      id: 'TRF-2026-412',
      programme: 'PRG-EDU-02',
      payee: 'Solar Science Kit Supplier',
      amount: 'INR 4,80,000',
      status: 'Disbursed',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'TRF-2026-409',
      programme: 'PRG-OPS-05',
      payee: 'Field Logistics & Fuel',
      amount: 'INR 1,20,000',
      status: 'Disbursed',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      id: 'TRF-2026-401',
      programme: 'PRG-EDU-02',
      payee: 'Teacher Training Workshop Venue',
      amount: 'INR 95,000',
      status: 'Disbursed',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  const programmes = [
    { value: 'PRG-EDU-02', label: 'PRG-EDU-02 — Rural STEM Bridge Labs' },
    { value: 'PRG-FOD-01', label: 'PRG-FOD-01 — Mid-Day Nutrition Drive' },
    { value: 'PRG-OPS-05', label: 'PRG-OPS-05 — Core Compliance & Field Ops' }
  ];

  const pools = [
    { value: 'EDUCATION', label: 'EDUCATION (Avail: INR 2,10,000)' },
    { value: 'FOOD', label: 'FOOD (Avail: INR 1,80,000)' },
    { value: 'OPERATIONS', label: 'OPERATIONS (Avail: INR 40,000)' }
  ];

  return (
    <SlideUp duration={500} delay={60}>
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
              <a href="/finance-contributions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">savings</span>
                <span>Incoming Contributions</span>
              </a>
              <a href="/finance-transfers" aria-current="page" className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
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
          <button type="button" onClick={() => Promise.resolve(logout()).catch(() => {})} className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Switch Role / Sign Out</span>
          </button>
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
              <a href="/finance-contributions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Incoming Contributions</a>
              <a href="/finance-transfers" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Allocations & Transfers</a>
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
              <span className="font-label text-label-lg text-umber truncate">Allocations &amp; Transfers</span>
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
            <h1 className="font-headline text-headline-lg text-umber">Fund Allocations &amp; Transfers</h1>
            <p className="font-body text-body-md text-on-surface-variant">Allocate pool funds to approved programmes and record outgoing vendor or field disbursements.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
            {/* Left Form: Record Outgoing Transfer */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-umber border-b border-outline-variant pb-gutter-xs">Record Outgoing Transfer</h2>
              <ScaleIn duration={400} delay={50}>
                <form id="transfer-form" className="flex flex-col gap-gutter-sm" onSubmit={handleSubmit}>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">Target Programme</span>
                  <select className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                    {programmes.map((p, i) => (
                      <option key={i} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">Source Funding Pool</span>
                  <select className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                    {pools.map((p, i) => (
                      <option key={i} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">Payee / Vendor Name (SIMULATED)</span>
                  <input type="text" placeholder="e.g. Sahyadri Solar Kits Co-op" className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
                </label>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Amount (INR)</span>
                    <input type="text" value="85,000" className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Voucher Ref</span>
                    <input type="text" value="TRF-2026-418" className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-on-surface">Disbursement Purpose</span>
                  <textarea rows="2" placeholder="Invoice reference and deliverables covered..." className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20" />
                </label>
                <button type="submit" className="mt-gutter-xs w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer">
                  Record Transfer Entry
                </button>
                <ScaleIn duration={400} delay={50}>
                  <p id="transfer-saved" role="status" hidden={!showSaved} className="font-body text-body-sm text-success">Transfer TRF-2026-418 logged to ledger (SIMULATED).</p>
                </ScaleIn>
                </form>
              </ScaleIn>
            </section>

            {/* Right Table: Outgoing Financial Transfers */}
            <section className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Transfer Ref</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Payee (SIMULATED)</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Amount (INR)</th>
                    <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {transfers.map((t, i) => (
                    <tr key={i} className="animate-slide-up hover:bg-surface-container-low/50 whitespace-nowrap" style={{ animationDelay: `${i * 50}ms` }}>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">{t.id}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{t.programme}</td>
                      <td className="px-gutter-md py-3.5 font-body text-body-md text-umber font-medium">{t.payee}</td>
                      <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">{t.amount}</td>
                      <td className="px-gutter-md py-3.5"><span className={`px-2.5 py-0.5 rounded-full ${t.statusClass} font-label text-label-sm`}>{t.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>
        </main>
      </div>
    </div>
    </SlideUp>
  );
}

export default FinanceTransfersPage;

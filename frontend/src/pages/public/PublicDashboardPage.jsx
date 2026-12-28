// Public Transparency Dashboard Page
// Mounted at /dashboard — open public portal, no login required.
// Port of the public transparency dashboard design, converted to React
// using the repo's existing Tailwind design tokens and react-router navigation.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../../routes';

const publicEvents = [
  { id: 'EVT-PUB-201', type: 'CONTRIBUTION', pool: 'EDUCATION', org: 'Rural STEM Bridge Labs · Sahyadri Rural Trust', metric: '₹1,00,000', date: '18 Dec 2026', status: 'VERIFIED' },
  { id: 'EVT-PUB-202', type: 'DISBURSEMENT', pool: 'HEALTHCARE', org: 'Mobile Maternal Clinics · Atria Civic Foundation', metric: '₹2,50,000', date: '17 Dec 2026', status: 'VERIFIED' },
  { id: 'EVT-PUB-203', type: 'ACTIVITY_VERIFIED', pool: 'BIO_DIVERSITY', org: 'Western Ghats Reforestation · Sahyadri Rural Trust', metric: '250 Saplings', date: '17 Dec 2026', status: 'AUDITED' },
  { id: 'EVT-PUB-204', type: 'CONTRIBUTION', pool: 'FOOD', org: 'Mid-Day Nutrition Drive · Sahyadri Rural Trust', metric: '₹75,000', date: '16 Dec 2026', status: 'VERIFIED' },
  { id: 'EVT-PUB-205', type: 'ACTIVITY_VERIFIED', pool: 'EDUCATION', org: 'Rural STEM Bridge Labs · Sahyadri Rural Trust', metric: '36 Students', date: '15 Dec 2026', status: 'AUDITED' },
];

const iconBadge = (icon) => (
  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{icon}</span>
);

export function PublicDashboardPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [poolFilter, setPoolFilter] = useState('ALL');

  const filtered = publicEvents.filter((e) => {
    const q = searchQuery.trim().toLowerCase();
    if (q && !e.id.toLowerCase().includes(q) && !e.org.toLowerCase().includes(q) && !e.pool.toLowerCase().includes(q)) return false;
    if (poolFilter !== 'ALL' && e.pool !== poolFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex flex-col">
      {/* Public Top Navigation Header */}
      <header className="bg-umber text-on-umber border-b border-umber-hover sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              id="mobile-menu-btn"
              type="button"
              aria-label="Open public navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 rounded text-on-umber hover:bg-umber-hover cursor-pointer"
              onClick={() => setIsMobileMenuOpen((m) => !m)}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            </button>

            <Link to={routes.public.home} className="flex items-center gap-gutter-sm shrink-0">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
                <span className="material-symbols-outlined text-[18px] text-on-primary">account_balance</span>
              </div>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-umber leading-tight">LoveAll Ledger</span>
                <span className="font-label text-label-sm text-umber-container/75 leading-tight">ASIP · Atria Foundation</span>
              </div>
            </Link>
          </div>

          <nav aria-label="Public transparency navigation" className="hidden md:flex items-center gap-1">
            <Link
              to={routes.public.home}
              aria-current="page"
              className="px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md whitespace-nowrap"
            >
              Public Dashboard
            </Link>
            <Link
              to={routes.public.ledger}
              className="px-gutter-md py-2 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors whitespace-nowrap"
            >
              Public Ledger
            </Link>
            <Link
              to={routes.public.traceability}
              className="px-gutter-md py-2 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors whitespace-nowrap"
            >
              Traceability Explorer
            </Link>
            <Link
              to={routes.public.grants}
              className="px-gutter-md py-2 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors whitespace-nowrap"
            >
              Expense Explorer
            </Link>
          </nav>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-umber-hover text-umber-container font-label text-label-sm">SIMULATED PUBLIC DATA</span>
            <Link to="/" className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md border border-umber-container/30 text-on-umber hover:bg-umber-hover font-label text-label-md transition-colors whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">login</span>
              <span>Partner Portal</span>
            </Link>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        <div
          id="mobile-nav"
          hidden={!isMobileMenuOpen}
          className="border-t border-on-umber/10 bg-umber px-gutter-md py-3 flex flex-col gap-1"
        >
          <Link to={routes.public.home} aria-current="page" className="px-3 py-2 rounded bg-primary text-on-primary font-label text-label-md whitespace-nowrap">Public Dashboard</Link>
          <Link to={routes.public.ledger} className="px-3 py-2 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md whitespace-nowrap">Public Ledger</Link>
          <Link to={routes.public.traceability} className="px-3 py-2 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md whitespace-nowrap">Traceability Explorer</Link>
          <Link to={routes.public.grants} className="px-3 py-2 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md whitespace-nowrap">Expense Explorer</Link>
        </div>
      </header>

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">

          {/* Hero + 2x2 KPI Strip Side-by-Side */}
          <section aria-labelledby="public-hero-title" className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch pb-gutter-lg border-b border-outline-variant">
            <div className="xl:col-span-7 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">public</span>
                    <span>OPEN PUBLIC PORTAL · NO LOGIN REQUIRED</span>
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
                </div>
                <h1 id="public-hero-title" className="font-headline text-display-md-mobile sm:text-display-md text-umber text-balance">
                  Public Impact &amp; Fund Transparency Dashboard
                </h1>
                <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-pretty">
                  Explore charitable fund inflows, purpose-pool allocations, active NGO programmes, and independently reviewed field activities across the LoveAll Transparency Ledger.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                <Link to={routes.public.ledger} className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-md transition-colors">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">menu_book</span>
                  <span>View Full Ledger</span>
                </Link>
                <Link to={routes.public.traceability} className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md shadow-sm transition-colors">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">account_tree</span>
                  <span>Trace a Contribution</span>
                </Link>
              </div>
            </div>

            <div aria-label="Public transparency summary" className="xl:col-span-5 grid grid-cols-2 gap-gutter-md items-stretch">
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Total Contributions</span>
                  <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">{iconBadge('savings')}</div>
                </div>
                <div>
                  <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹42,50,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Across 5 purpose pools <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
                </div>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Disbursed to Programmes</span>
                  <div className="w-8 h-8 rounded bg-umber-container text-on-umber-container flex items-center justify-center shrink-0">{iconBadge('payments')}</div>
                </div>
                <div>
                  <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹24,15,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">56.8% deployed <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
                </div>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Verified Partner NGOs</span>
                  <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">{iconBadge('verified')}</div>
                </div>
                <div>
                  <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">04 Partners</p>
                  <p className="font-body text-body-sm text-on-surface-variant">100% compliance-checked <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
                </div>
              </article>

              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Verified Field Activities</span>
                  <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">{iconBadge('fact_check')}</div>
                </div>
                <div>
                  <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">72 Approved</p>
                  <p className="font-body text-body-sm text-on-surface-variant">18 awaiting review <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
                </div>
              </article>
            </div>
          </section>

          {/* Two-Column Analytics & Purpose Pool Allocation */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left (7 cols): Purpose-Based Fund Pools */}
            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-lg text-umber">Purpose-Based Fund Pools</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    Received funds and programme disbursements across the five LoveAll purpose categories (SIMULATED).
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm self-start">5 Pools</span>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {[
                  {
                    label: 'EDUCATION',
                    metric: '₹9,40,000 / ₹15,00,000',
                    width: '63%',
                    detail: '63% disbursed · Rural STEM Bridge Labs &amp; literacy centres',
                    color: 'bg-primary',
                    container: 'bg-primary-container',
                    containerText: 'text-on-primary-container',
                  },
                  {
                    label: 'FOOD',
                    metric: '₹7,80,000 / ₹12,50,000',
                    width: '62%',
                    detail: '62% disbursed · Mid-Day Nutrition Drive &amp; grain security',
                    color: 'bg-warning',
                    container: 'bg-warning-container',
                    containerText: 'text-on-warning-container',
                  },
                  {
                    label: 'HEALTHCARE',
                    metric: '₹3,10,000 / ₹4,00,000',
                    width: '78%',
                    detail: '78% disbursed · Mobile Maternal Clinics &amp; prenatal care',
                    color: 'bg-success',
                    container: 'bg-success-container',
                    containerText: 'text-on-success-container',
                  },
                  {
                    label: 'BIO_DIVERSITY',
                    metric: '₹2,65,000 / ₹8,00,000',
                    width: '33%',
                    detail: '33% disbursed · Western Ghats Reforestation &amp; watershed care',
                    color: 'bg-umber',
                    container: 'bg-umber-container',
                    containerText: 'text-on-umber-container',
                  },
                  {
                    label: 'OPERATIONS',
                    metric: '₹1,20,000 / ₹3,00,000',
                    width: '40%',
                    detail: '40% disbursed · Core administration &amp; compliance audits',
                    color: 'bg-outline',
                    container: 'bg-surface-container',
                    containerText: 'text-on-surface',
                  },
                ].map((pool, i) => (
                  <div key={i} className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded ${pool.container} ${pool.containerText} font-mono text-mono-sm`}>{pool.label}</span>
                      <span className="font-mono text-mono-sm text-umber tabular-nums">{pool.metric}</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div className={`h-full ${pool.color} rounded-full`} style={{ width: pool.width }}></div>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant" dangerouslySetInnerHTML={{ __html: pool.detail }}></p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right (5 cols): Fund Distribution & Independent Verification */}
            <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Pool Share &amp; Verification Health</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Fund allocation share and independent activity verification counts (SIMULATED).
                </p>
              </div>

              <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col sm:flex-row items-center gap-gutter-md">
                <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0" role="img" aria-label="Fund pool distribution doughnut chart">
                  <circle cx="60" cy="60" r="44" fill="none" stroke="#EAE1D5" strokeWidth="16"></circle>
                  <circle cx="60" cy="60" r="44" fill="none" stroke="#B84A27" strokeWidth="16" strokeDasharray="97 276.46" strokeDashoffset="0" transform="rotate(-90 60 60)"></circle>
                  <circle cx="60" cy="60" r="44" fill="none" stroke="#9A6700" strokeWidth="16" strokeDasharray="80 276.46" strokeDashoffset="-97" transform="rotate(-90 60 60)"></circle>
                  <circle cx="60" cy="60" r="44" fill="none" stroke="#2C221E" strokeWidth="16" strokeDasharray="52 276.46" strokeDashoffset="-177" transform="rotate(-90 60 60)"></circle>
                  <circle cx="60" cy="60" r="44" fill="none" stroke="#115E3B" strokeWidth="16" strokeDasharray="47.46 276.46" strokeDashoffset="-229" transform="rotate(-90 60 60)"></circle>
                  <text x="60" y="57" textAnchor="middle" className="fill-umber font-headline text-[16px] font-bold">₹42.5L</text>
                  <text x="60" y="72" textAnchor="middle" className="fill-on-surface-variant font-label text-[9px]">TOTAL POOL</text>
                </svg>

                <div className="flex-1 w-full flex flex-col gap-2">
                  {[
                    { label: 'Education', color: 'bg-primary', share: '35.3%' },
                    { label: 'Food', color: 'bg-warning', share: '29.4%' },
                    { label: 'Bio-Diversity', color: 'bg-umber', share: '18.8%' },
                    { label: 'Healthcare &amp; Ops', color: 'bg-success', share: '16.5%' },
                  ].map((p, i) => (
                    <div key={i} className="flex items-center justify-between text-body-sm">
                      <span className="flex items-center gap-2 text-umber">
                        <span className={`w-2.5 h-2.5 rounded-full ${p.color}`}></span>{p.label}
                      </span>
                      <span className="font-mono text-mono-sm text-umber tabular-nums">{p.share}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="p-3 rounded bg-success-container">
                  <p className="font-label text-label-sm text-on-success-container">Verified Activities</p>
                  <p className="font-headline text-headline-md text-on-success-container tabular-nums">72</p>
                  <p className="font-body text-body-sm text-on-success-container/80">Evidence approved</p>
                </div>
                <div className="p-3 rounded bg-warning-container">
                  <p className="font-label text-label-sm text-on-warning-container">Pending Review</p>
                  <p className="font-headline text-headline-md text-on-warning-container tabular-nums">18</p>
                  <p className="font-body text-body-sm text-on-warning-container/80">Supervisor / verifier queue</p>
                </div>
              </div>

              <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-start gap-2">
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0 mt-0.5" aria-hidden="true">verified_user</span>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Financial disbursements and field activity verification are tracked separately. Every activity requires independent review.
                </p>
              </div>
            </div>
          </section>

          {/* Active Programmes Directory */}
          <section aria-label="Active public programmes" className="flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-umber">Active Partner Programmes</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Inspect programme-level fund deployment and verified field activity progress (SIMULATED).</p>
              </div>
              <Link to={routes.public.traceability} className="font-label text-label-md text-primary hover:underline">Open Traceability Explorer →</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
              {[
                {
                  label: 'EDUCATION',
                  container: 'bg-primary-container',
                  containerText: 'text-on-primary-container',
                  id: 'PRG-SIM-001',
                  name: 'Rural STEM Bridge Labs',
                  org: 'Sahyadri Rural Trust · Wardha',
                  amount: '₹9,40,000',
                },
                {
                  label: 'FOOD',
                  container: 'bg-warning-container',
                  containerText: 'text-on-warning-container',
                  id: 'PRG-SIM-002',
                  name: 'Mid-Day Nutrition Drive',
                  org: 'Sahyadri Rural Trust · Nashik',
                  amount: '₹7,80,000',
                },
                {
                  label: 'HEALTHCARE',
                  container: 'bg-success-container',
                  containerText: 'text-on-success-container',
                  id: 'PRG-SIM-003',
                  name: 'Mobile Maternal Clinics',
                  org: 'Atria Civic Foundation · Satara',
                  amount: '₹3,10,000',
                },
                {
                  label: 'BIO_DIVERSITY',
                  container: 'bg-umber-container',
                  containerText: 'text-on-umber-container',
                  id: 'PRG-SIM-004',
                  name: 'Western Ghats Reforestation',
                  org: 'Sahyadri Rural Trust · Pune',
                  amount: '₹2,65,000',
                },
              ].map((program, i) => (
                <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-3 h-full">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded ${program.container} ${program.containerText} font-mono text-mono-sm`}>{program.label}</span>
                      <span className="font-mono text-mono-sm text-outline">{program.id}</span>
                    </div>
                    <h3 className="font-title text-title-md text-umber">{program.name}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">{program.org}</p>
                  </div>
                  <div className="pt-2 border-t border-outline-variant flex items-center justify-between text-body-sm">
                    <span className="font-mono text-mono-sm text-umber tabular-nums">{program.amount}</span>
                    <Link to={routes.public.traceability} className="font-label text-label-sm text-primary hover:underline">Trace →</Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Recent Verified Public Ledger Entries */}
          <section aria-label="Recent verified public ledger entries" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
            <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Recent Public Ledger Entries</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Filter verified contributions, programme disbursements, and audited activities (SIMULATED).</p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <div className="relative">
                  <span className="material-symbols-outlined text-[16px] text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
                  <input
                    id="pub-search"
                    type="search"
                    placeholder="Search event ID or pool..."
                    aria-label="Search public ledger entries"
                    className="pl-8 pr-3 py-1.5 rounded border border-outline-variant bg-surface text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  id="pub-pool-filter"
                  aria-label="Filter by purpose pool"
                  className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  value={poolFilter}
                  onChange={(e) => setPoolFilter(e.target.value)}
                >
                  <option value="ALL">All Purpose Pools</option>
                  <option value="EDUCATION">EDUCATION</option>
                  <option value="FOOD">FOOD</option>
                  <option value="HEALTHCARE">HEALTHCARE</option>
                  <option value="BIO_DIVERSITY">BIO_DIVERSITY</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container-low border-b border-outline-variant">
                  <tr>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Event ID</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record Type</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Purpose Pool</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Programme / Partner</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount / Metric</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verification</th>
                    <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody id="pub-tbody" className="divide-y divide-outline-variant">
                  {filtered.map((e) => (
                    <tr key={e.id} className="hover:bg-surface-container-low/60 transition-colors">
                      <td className="px-3 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{e.id}</td>
                      <td className="px-3 py-3 font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">{e.type}</td>
                      <td className="px-3 py-3"><span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">{e.pool}</span></td>
                      <td className="px-3 py-3 font-body text-body-sm text-umber">{e.org}</td>
                      <td className="px-3 py-3 font-mono text-mono-sm text-umber tabular-nums text-right whitespace-nowrap">{e.metric}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant whitespace-nowrap">{e.date}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${e.status === 'VERIFIED' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'} font-label text-label-sm`}>{e.status}</span>
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <Link to={routes.public.ledger} className="font-label text-label-md text-primary hover:underline">View Receipt</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div id="pub-mobile-cards" className="md:hidden divide-y divide-outline-variant">
              {filtered.map((e) => (
                <article key={e.id} className="p-gutter-md flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-umber">{e.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full ${e.status === 'VERIFIED' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'} font-label text-label-sm`}>{e.status}</span>
                  </div>
                  <p className="font-title text-title-md text-umber text-balance">{e.org}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">{e.pool}</span>
                    <span className="font-mono text-title-md text-umber tabular-nums">{e.metric}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-body text-body-sm text-on-surface-variant">{e.type} · {e.date}</span>
                    <Link to={routes.public.ledger} className="font-label text-label-md text-primary">Receipt →</Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>

        {/* Public Footer */}
        <footer className="bg-surface-container-low border-t border-outline-variant py-gutter-lg px-gutter-md md:px-gutter-lg mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-on-surface-variant">
              LoveAll Transparency Ledger · ASIP / Atria Foundation. All displayed records and financial figures are{' '}
              <span className="font-mono text-mono-sm text-umber">SIMULATED</span>.
            </p>
            <div className="flex items-center gap-gutter-md">
              <Link to={routes.public.ledger} className="font-label text-label-sm text-umber hover:text-primary underline">Public Ledger</Link>
              <Link to={routes.public.traceability} className="font-label text-label-sm text-umber hover:text-primary underline">Traceability Explorer</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default PublicDashboardPage;

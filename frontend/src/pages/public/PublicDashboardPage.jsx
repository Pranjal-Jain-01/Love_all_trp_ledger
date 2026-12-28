// Public Transparency Dashboard Page
// Mounted at /dashboard — open public portal, no login required.
// Loads public transparency data from the backend (/public/stats, /public/programmes, /public/activities).
// Where backend data is absent, renders "No data to show for now".

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { publicService } from '../../services/public/public.service';
import { routes } from '../../routes';

const EMPTY_MESSAGE = 'No data to show for now';

const EmptyBlock = ({ message = EMPTY_MESSAGE, minHeight = 'min-h-[200px]' }) => (
  <div className={`bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col items-center justify-center gap-gutter-sm ${minHeight}`}>
    <span className="material-symbols-outlined text-[32px] text-outline-variant" aria-hidden="true">
      offline_bolt
    </span>
    <p className="font-body text-body-sm text-on-surface-variant">{message}</p>
  </div>
);

const iconBadge = (icon) => (
  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{icon}</span>
);

const formatMoney = (value) => {
  if (value == null || value === '') return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Number(value)
  );
};

const formatDate = (value) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
};

export function PublicDashboardPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Load public stats from the backend.
  const {
    data: statsResponse,
    loading: statsLoading,
  } = useApi(() => publicService.getStats(), []);

  // Load public programmes from the backend.
  const {
    data: programmesResponse,
    loading: programmesLoading,
  } = useApi(() => publicService.getProgrammes({ limit: 10 }), []);

  // Load public activities from the backend.
  const {
    data: activitiesResponse,
    loading: activitiesLoading,
  } = useApi(() => publicService.getActivities({ limit: 10 }), []);

  const loading = statsLoading || programmesLoading || activitiesLoading;

  // Each endpoint is tolerated independently: if the backend is unreachable or
  // returns an error, that section simply shows "No data to show for now".
  const stats = statsResponse?.data ?? {};
  const programmes = programmesResponse?.data ?? [];
  const activities = activitiesResponse?.data ?? [];

  const orgCount = stats.organisations ?? 0;
  const programmeCount = stats.programmes ?? 0;
  const activityCount = stats.activities ?? 0;

  const verifiedActivities = activities.filter((a) => (a.impactState || '').toUpperCase() === 'COMPLETED').length;
  const pendingActivities = activities.filter((a) => (a.impactState || '').toUpperCase() !== 'COMPLETED').length;

  const filteredActivities = activities.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      a.jobCode,
      a.activityKind,
      a.organisation?.legalName,
      a.organisation?.displayName,
      a.programme?.name,
      a.description,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex flex-col items-center justify-center py-gutter-xl">
        <div className="flex flex-col items-center justify-center gap-gutter-md min-h-[200px]">
          <span className="material-symbols-outlined text-[48px] text-umber" aria-hidden="true">history</span>
          <p className="font-body text-body-md text-on-surface-variant">Loading public transparency data…</p>
        </div>
      </div>
    );
  }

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
              {/* Total Contributions — no public financial endpoint */}
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Total Contributions</span>
                  <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">{iconBadge('savings')}</div>
                </div>
                <div>
                  <p className="font-body text-body-sm text-on-surface-variant text-center">{EMPTY_MESSAGE}</p>
                </div>
              </article>

              {/* Disbursed to Programmes — no public financial endpoint */}
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Disbursed to Programmes</span>
                  <div className="w-8 h-8 rounded bg-umber-container text-on-umber-container flex items-center justify-center shrink-0">{iconBadge('payments')}</div>
                </div>
                <div>
                  <p className="font-body text-body-sm text-on-surface-variant text-center">{EMPTY_MESSAGE}</p>
                </div>
              </article>

              {/* Verified Partner NGOs ← backend stats */}
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Verified Partner NGOs</span>
                  <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">{iconBadge('verified')}</div>
                </div>
                <div>
                  {orgCount === 0 ? (
                    <p className="font-body text-body-sm text-on-surface-variant text-center">{EMPTY_MESSAGE}</p>
                  ) : (
                    <>
                      <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">{orgCount}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">Organisations registered in the public ledger</p>
                    </>
                  )}
                </div>
              </article>

              {/* Verified Field Activities ← backend activities */}
              <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface-variant">Verified Field Activities</span>
                  <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">{iconBadge('fact_check')}</div>
                </div>
                <div>
                  {activityCount === 0 ? (
                    <p className="font-body text-body-sm text-on-surface-variant text-center">{EMPTY_MESSAGE}</p>
                  ) : (
                    <>
                      <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">{verifiedActivities}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {pendingActivities} awaiting review
                      </p>
                    </>
                  )}
                </div>
              </article>
            </div>
          </section>

          {/* Two-Column Analytics & Purpose Pool Allocation */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left (7 cols): Purpose-Based Fund Pools — no public pool endpoint */}
            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-lg text-umber">Purpose-Based Fund Pools</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    Received funds and programme disbursements across the LoveAll purpose categories.
                  </p>
                </div>
              </div>
              <EmptyBlock minHeight="min-h-[320px]" />
            </div>

            {/* Right (5 cols): Fund Distribution & Independent Verification */}
            <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Pool Share &amp; Verification Health</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Fund allocation share and independent activity verification counts.
                </p>
              </div>

              {/* Doughnut chart — no pool data */}
              <div className="p-4 rounded bg-surface border border-outline-variant flex flex-col items-center justify-center gap-gutter-md min-h-[200px]">
                <EmptyBlock message="No pool share data to show for now" minHeight="auto" />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="p-3 rounded bg-success-container flex flex-col gap-1">
                  <p className="font-label text-label-sm text-on-success-container">Verified Activities</p>
                  {activityCount === 0 ? (
                    <p className="font-body text-body-sm text-on-success-container text-center">{EMPTY_MESSAGE}</p>
                  ) : (
                    <>
                      <p className="font-headline text-headline-md text-on-success-container tabular-nums">{verifiedActivities}</p>
                      <p className="font-body text-body-sm text-on-success-container/80">Evidence approved</p>
                    </>
                  )}
                </div>
                <div className="p-3 rounded bg-warning-container flex flex-col gap-1">
                  <p className="font-label text-label-sm text-on-warning-container">Pending Review</p>
                  {activityCount === 0 ? (
                    <p className="font-body text-body-sm text-on-warning-container text-center">{EMPTY_MESSAGE}</p>
                  ) : (
                    <>
                      <p className="font-headline text-headline-md text-on-warning-container tabular-nums">{pendingActivities}</p>
                      <p className="font-body text-body-sm text-on-warning-container/80">Supervisor / verifier queue</p>
                    </>
                  )}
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
                <p className="font-body text-body-sm text-on-surface-variant">Inspect programme-level fund deployment and verified field activity progress.</p>
              </div>
              <Link to={routes.public.traceability} className="font-label text-label-md text-primary hover:underline">Open Traceability Explorer →</Link>
            </div>

            {programmeCount === 0 || programmes.length === 0 ? (
              <EmptyBlock minHeight="min-h-[320px]" />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
                {programmes.map((program, i) => {
                  const budget = formatMoney(program.budget);
                  return (
                    <article key={program.id || i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-3 h-full">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm text-outline">{program.id}</span>
                        </div>
                        <h3 className="font-title text-title-md text-umber">{program.name}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant">{program.organisation?.displayName || program.organisation?.legalName || '—'}</p>
                      </div>
                      <div className="pt-2 border-t border-outline-variant flex items-center justify-between text-body-sm">
                        <span className="font-mono text-mono-sm text-umber tabular-nums">{budget}</span>
                        <Link to={routes.public.traceability} className="font-label text-label-sm text-primary hover:underline">Trace →</Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Verified Public Ledger Entries */}
          <section aria-label="Recent verified public ledger entries" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
            <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Recent Public Ledger Entries</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Filter verified contributions, programme disbursements, and audited activities.</p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <div className="relative">
                  <span className="material-symbols-outlined text-[16px] text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
                  <input
                    id="pub-search"
                    type="search"
                    placeholder="Search event ID or partner..."
                    aria-label="Search public ledger entries"
                    className="pl-8 pr-3 py-1.5 rounded border border-outline-variant bg-surface text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              {activityCount === 0 || activities.length === 0 ? (
                <EmptyBlock minHeight="min-h-[320px]" />
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Event ID</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Record Type</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Partner / Programme</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Amount / Metric</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verification</th>
                      <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredActivities.map((e) => {
                      const metric = e.quantity != null ? `${Number(e.quantity)}${e.quantityUnit ? ' ' + e.quantityUnit : ''}` : '—';
                      const statusUpper = (e.impactState || '').toUpperCase();
                      return (
                        <tr key={e.id} className="hover:bg-surface-container-low/60 transition-colors">
                          <td className="px-3 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{e.jobCode}</td>
                          <td className="px-3 py-3 font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">{e.activityKind}</td>
                          <td className="px-3 py-3 font-body text-body-sm text-umber">{e.organisation?.legalName || e.organisation?.displayName || e.programme?.name || '—'}</td>
                          <td className="px-3 py-3 font-mono text-mono-sm text-umber tabular-nums text-right whitespace-nowrap">{metric}</td>
                          <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant whitespace-nowrap">{formatDate(e.occurredAt)}</td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${statusUpper === 'COMPLETED' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'} font-label text-label-sm`}
                            >
                              {statusUpper || '—'}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right whitespace-nowrap">
                            <Link to={routes.public.ledger} className="font-label text-label-md text-primary hover:underline">View Receipt</Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Mobile Stacked Cards */}
            <div id="pub-mobile-cards" className="md:hidden divide-y divide-outline-variant">
              {activityCount === 0 || activities.length === 0 ? (
                <EmptyBlock minHeight="auto" />
              ) : filteredActivities.map((e) => {
                const metric = e.quantity != null ? `${Number(e.quantity)}${e.quantityUnit ? ' ' + e.quantityUnit : ''}` : '—';
                const statusUpper = (e.impactState || '').toUpperCase();
                return (
                  <article key={e.id} className="p-gutter-md flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-umber">{e.jobCode}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${statusUpper === 'COMPLETED' ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'} font-label text-label-sm`}
                      >
                        {statusUpper || '—'}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-umber text-balance">{e.organisation?.legalName || e.organisation?.displayName || e.programme?.name || '—'}</p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">{e.activityKind}</span>
                      <span className="font-mono text-title-md text-umber tabular-nums">{metric}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-body text-body-sm text-on-surface-variant">{e.activityKind} · {formatDate(e.occurredAt)}</span>
                      <Link to={routes.public.ledger} className="font-label text-label-md text-primary">Receipt →</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>

        {/* Public Footer */}
        <footer className="bg-surface-container-low border-t border-outline-variant py-gutter-lg px-gutter-md md:px-gutter-lg mt-auto">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-on-surface-variant">
              LoveAll Transparency Ledger · ASIP / Atria Foundation. Public figures loaded from the backend ledger.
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

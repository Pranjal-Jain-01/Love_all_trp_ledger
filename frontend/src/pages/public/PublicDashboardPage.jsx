// Public Transparency Dashboard Page
// Mounted at /dashboard — open public portal, no login required.
// Loads public transparency data from the backend (/public/stats, /public/programmes, /public/activities).
// Where backend data is absent, renders "No data to show for now".

import { useEffect, useState } from 'react';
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

const formatMoney = (value) => {
  if (value == null || value === '') return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    Number(value)
  );
};

const formatDate = (value) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
};

const PUBLIC_POOLS = ['FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY', 'OPERATIONS'];
const validAmount = (value) => (typeof value === 'string' || typeof value === 'number') &&
  /^\d+(?:\.\d{1,2})?$/.test(String(value)) && Number.isFinite(Number(value));

function SimulatedTotals() {
  const [state, setState] = useState({ loading: true, error: false, data: null });
  const [impact, setImpact] = useState({ loading: true, error: false, data: null });
  const load = async () => {
    setState({ loading: true, error: false, data: null });
    try {
      const response = await publicService.getTransparencyTotals();
      const data = response?.data;
      const valid = response?.success === true && data?.simulated === true && data.currency === 'INR' &&
        validAmount(data.receivedAmount) && validAmount(data.allocatedAmount) && validAmount(data.disbursedAmount) &&
        Array.isArray(data.allocations) && data.allocations.length === PUBLIC_POOLS.length &&
        PUBLIC_POOLS.every((pool) => data.allocations.some((item) => item.pool === pool && validAmount(item.amount)));
      if (!valid) throw new Error('Malformed totals');
      setState({ loading: false, error: false, data });
    } catch {
      setState({ loading: false, error: true, data: null });
    }
  };
  const loadImpact = async () => {
    setImpact({ loading: true, error: false, data: null });
    try {
      const data = await publicService.getVerifiedMealImpact();
      if (data?.simulated !== true || data?.verified !== true || !Number.isSafeInteger(data.count) || data.count < 0 ||
          !Number.isSafeInteger(data.totalMealsVerified) || data.totalMealsVerified < 0) throw new Error('Malformed impact');
      setImpact({ loading: false, error: false, data });
    } catch {
      setImpact({ loading: false, error: true, data: null });
    }
  };
  useEffect(() => { void load(); void loadImpact(); }, []);
  const cardValue = (loading, error, value) => loading ? 'Loading…' : error ? 'Unavailable' : formatMoney(value);
  const allocationSum = state.data?.allocations.reduce((sum, item) => sum + Number(item.amount), 0);
  return (
    <section aria-labelledby="simulated-totals-title" className="flex flex-col gap-gutter-md">
      <div><div className="flex flex-wrap items-center gap-3"><h2 id="simulated-totals-title" className="font-title text-title-lg text-umber">Simulated public totals</h2><span className="rounded-full bg-warning-container px-2.5 py-1 font-label text-label-sm text-on-warning-container">TEST DATA</span></div>
        <p className="mt-1 text-body-sm text-on-surface-variant">Amounts come from recorded simulated contributions, pool allocations, and processed disbursements.</p></div>
      <div className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {[['Received', state.data?.receivedAmount], ['Allocated', state.data?.allocatedAmount], ['Disbursed', state.data?.disbursedAmount]].map(([label, value]) => <article key={label} className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-md"><p className="font-label text-label-sm text-on-surface-variant">{label}</p><p className="mt-1 font-title text-title-lg text-umber">{cardValue(state.loading, state.error, value)}</p></article>)}
        <article className="rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-md"><p className="font-label text-label-sm text-on-surface-variant">Approved, ledger-committed meal records</p><p className="mt-1 font-title text-title-lg text-umber">{impact.loading ? 'Loading…' : impact.error ? 'Unavailable' : impact.data.count.toLocaleString()}</p><p className="text-body-sm text-on-surface-variant">{impact.loading || impact.error ? '' : `${impact.data.totalMealsVerified.toLocaleString()} meals verified`}</p></article>
      </div>
      <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container-lowest"><table className="w-full text-left"><caption className="px-4 py-3 text-left font-title text-title-md text-umber">Allocation across named pools (INR)</caption><thead className="bg-surface-container-low"><tr><th className="px-4 py-2">Pool</th><th className="px-4 py-2 text-right">Allocated</th></tr></thead><tbody className="divide-y divide-outline-variant">{PUBLIC_POOLS.map((pool) => { const row = state.data?.allocations.find((item) => item.pool === pool); return <tr key={pool}><th scope="row" className="px-4 py-2 font-medium">{pool}</th><td className="px-4 py-2 text-right tabular-nums">{cardValue(state.loading, state.error, row?.amount)}</td></tr>; })}<tr className="bg-surface-container-low"><th scope="row" className="px-4 py-2">Total allocated</th><td className="px-4 py-2 text-right font-semibold tabular-nums">{cardValue(state.loading, state.error, state.data?.allocatedAmount)}</td></tr></tbody></table></div>
      {(state.error || impact.error) && <p role="alert" className="text-body-sm text-error">{state.error && <button type="button" onClick={() => void load()} className="underline">Retry financial totals</button>}{state.error && impact.error ? ' · ' : ''}{impact.error && <button type="button" onClick={() => void loadImpact()} className="underline">Retry verified activity totals</button>}</p>}
      {state.data && Math.abs(allocationSum - Number(state.data.allocatedAmount)) > 0.005 && <p role="alert" className="text-body-sm text-error">Pool allocation details do not match the allocated total.</p>}
      <aside className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-md text-body-sm text-on-surface-variant"><p><strong>Demonstrated:</strong> simulated contribution totals, allocations across five named pools, simulated processed disbursements, and approval-based meal verification after ledger commitment. Isolated tests also demonstrate correction and erasure while preserving ledger integrity.</p><p className="mt-2"><strong>Not demonstrated:</strong> real donations or financial transactions, real beneficiaries or independently verified real-world impact, or a production-grade financial or regulatory audit. The prototype reports test data and ledger commitments only.</p></aside>
    </section>
  );
}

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

  const programmeCount = stats.programmes ?? 0;
  const activityCount = stats.activities ?? 0;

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
                  Explore simulated fund inflows and allocations, active NGO programmes, and approved meal records committed to the prototype ledger.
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

          </section>

          <SimulatedTotals />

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
          <section aria-label="Recent public activity records" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
            <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Recent Public Activity Records</h2>
                <p className="font-body text-body-sm text-on-surface-variant">These general activity records are separate from the verified meal totals above, which require approval and ledger commitment.</p>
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

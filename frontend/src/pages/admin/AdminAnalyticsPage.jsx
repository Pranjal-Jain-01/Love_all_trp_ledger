import { useEffect, useMemo, useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList } from '../../components/animations';
import { useAuth } from '../../context/AuthContext';
import { useOrganisationContext } from '../../context/OrganisationContext';

// Admin navigation items (15 items matching HTML design)
const navigationItems = [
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

// This fixture reproduces the supplied prototype. It is deliberately not
// presented as live or independently verified platform data.
const monthlyTrend = [
  { month: 'Apr', key: '2026-04', contributions: 3.0, activities: 11 },
  { month: 'May', key: '2026-05', contributions: 3.4, activities: 12 },
  { month: 'Jun', key: '2026-06', contributions: 3.1, activities: 10 },
  { month: 'Jul', key: '2026-07', contributions: 4.6, activities: 14 },
  { month: 'Aug', key: '2026-08', contributions: 4.2, activities: 13 },
  { month: 'Sep', key: '2026-09', contributions: 5.4, activities: 16 },
  { month: 'Oct', key: '2026-10', contributions: 6.0, activities: 18 },
  { month: 'Nov', key: '2026-11', contributions: 5.2, activities: 15 },
  { month: 'Dec', key: '2026-12', contributions: 7.6, activities: 19 },
];

const fundPools = [
  { name: 'Food', amount: 1250000, color: 'bg-umber' },
  { name: 'Education', amount: 1500000, color: 'bg-primary' },
  { name: 'Healthcare', amount: 400000, color: 'bg-secondary' },
  { name: 'Bio-diversity', amount: 800000, color: 'bg-success' },
  { name: 'Operations', amount: 300000, color: 'bg-outline' },
];

const programmeActivity = [
  { category: 'Education', count: 48, color: 'bg-primary' },
  { category: 'Food', count: 39, color: 'bg-umber' },
  { category: 'Bio-diversity', count: 25, color: 'bg-success' },
  { category: 'Healthcare', count: 16, color: 'bg-secondary' },
];

const complianceSegments = [
  { label: 'Compliant', value: 64, color: '#115E3B' },
  { label: 'Pending review', value: 23, color: '#9A6700' },
  { label: 'Action needed', value: 13, color: '#991B1B' },
];

const sampleEvents = [
  { description: 'Sample contribution report recorded', org: 'Example organisation', user: 'Demo finance user', date: '18 Dec 2026', status: 'Sample record', tone: 'success' },
  { description: 'Programme activity submitted for review', org: 'Example organisation', user: 'Demo field user', date: '16 Dec 2026', status: 'In review', tone: 'warning' },
  { description: 'Compliance review opened', org: 'Example organisation', user: 'Demo administrator', date: '14 Dec 2026', status: 'Pending', tone: 'warning' },
  { description: 'Sample supporting document attached', org: 'Example organisation', user: 'Demo finance user', date: '10 Dec 2026', status: 'Needs review', tone: 'error' },
];

const demoOverview = [
  { label: 'Total Organisations', value: '12', detail: '+2 this quarter', icon: 'corporate_fare', tone: 'text-umber', detailTone: 'text-success' },
  { label: 'Total Users', value: '142', detail: '+11.8% vs prev', icon: 'group', tone: 'text-umber', detailTone: 'text-success' },
  { label: 'Total Contributions', icon: 'savings', tone: 'text-primary', detailTone: 'text-success', value: null },
  { label: 'Active Programmes', value: '19', detail: '5 pools covered', icon: 'folder_open', tone: 'text-umber', detailTone: 'text-on-surface-variant' },
  { label: 'Total Activities', value: '128', detail: '94% marked reviewed · demo', icon: 'fact_check', tone: 'text-success', detailTone: 'text-success' },
  { label: 'Pending Approvals', value: '16', detail: 'Needs review', icon: 'hourglass_top', tone: 'text-warning', detailTone: 'text-warning' },
];

const formatLakhs = (amount) => `INR ${amount.toFixed(1)}L`;

function getRangeDates(range, customStart, customEnd) {
  if (range === '30d') return { start: '2026-11-20', end: '2026-12-19' };
  if (range === 'q4') return { start: '2026-10-01', end: '2026-12-19' };
  if (range === 'custom') return { start: customStart, end: customEnd };
  return { start: '2026-04-01', end: '2026-12-19' };
}

function monthOverlapsRange(monthKey, start, end) {
  if (!start || !end || start > end) return false;
  const [year, month] = monthKey.split('-').map(Number);
  const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
  const nextMonth = new Date(year, month, 1);
  const monthEnd = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-01`;
  return monthStart <= end && monthEnd > start;
}

function downloadCsv(rows, fileName) {
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function AdminAnalyticsPage() {
  const { user } = useAuth();
  const { currentOrganisation } = useOrganisationContext();
  const [dateRange, setDateRange] = useState('fy26');
  const [customStart, setCustomStart] = useState('2026-04-01');
  const [customEnd, setCustomEnd] = useState('2026-12-19');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshLabel, setRefreshLabel] = useState('');

  useEffect(() => {
    if (!refreshing) return undefined;
    const timer = window.setTimeout(() => {
      setRefreshing(false);
      setRefreshLabel('Static demo snapshot refreshed');
    }, 350);
    return () => window.clearTimeout(timer);
  }, [refreshing]);

  const rangeDates = getRangeDates(dateRange, customStart, customEnd);
  const invalidCustomRange = dateRange === 'custom' && rangeDates.start > rangeDates.end;
  const visibleMonths = useMemo(
    () => monthlyTrend.filter((item) => monthOverlapsRange(item.key, rangeDates.start, rangeDates.end)),
    [rangeDates.start, rangeDates.end],
  );
  const selectedContributions = visibleMonths.reduce((total, month) => total + month.contributions, 0);
  const visibleActivities = visibleMonths.reduce((total, month) => total + month.activities, 0);
  const organizationName =
    currentOrganisation?.displayName ||
    currentOrganisation?.legalName ||
    currentOrganisation?.name ||
    user?.organisation ||
    'Demo Organisation';
  const userName = user?.name || user?.fullName || user?.username || 'Priya Nair';
  const userInitials = user?.avatar || userName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const userRole = user?.roleLabel || 'Platform Admin';

  const handleExport = () => {
    const rows = [
      ['LoveAll Ledger — Platform Analytics (SIMULATED DEMO DATA)'],
      ['Selected date range', `${rangeDates.start} to ${rangeDates.end}`],
      ['Note', 'Illustrative prototype values only; not live, audited, or independently verified.'],
      [],
      ['Monthly contributions', 'INR lakhs', 'Sample activities'],
      ...visibleMonths.map((month) => [month.month, month.contributions.toFixed(1), month.activities]),
      [],
      ['Fund pool distribution', 'INR'],
      ...fundPools.map((pool) => [pool.name, pool.amount]),
      [],
      ['Programme activity category', 'Sample submissions'],
      ...programmeActivity.map((item) => [item.category, item.count]),
    ];
    downloadCsv(rows, 'loveall-analytics-demo.csv');
  };

  return (
    <PageLayout
      navigationItems={navigationItems}
      activeRoute="/admin-analytics"
      organisation={{ name: organizationName }}
      sidebarTitle="Admin Workspace"
      sidebarSubtitle="ASIP · Atria Foundation"
      breadcrumbs={[{ label: 'Admin', href: '/admin-dashboard' }, { label: 'Platform Analytics' }]}
      user={{ name: userName, role: userRole, initials: userInitials }}
    >
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-umber">Platform Analytics</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Monitor financial activity, programmes and platform performance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <label className="sr-only" htmlFor="analytics-date-range">Date range</label>
            <select
              id="analytics-date-range"
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value)}
              className="px-3 py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-umber focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            >
              <option value="fy26">FY 2026–27 (Apr–Dec)</option>
              <option value="30d">Last 30 Days</option>
              <option value="q4">Q4 2026</option>
              <option value="custom">Custom Date Range</option>
            </select>
            {dateRange === 'custom' && (
              <div id="custom-range-inputs" className="flex flex-wrap items-center gap-1.5">
                <label className="sr-only" htmlFor="analytics-start-date">Start date</label>
                <input
                  id="analytics-start-date"
                  type="date"
                  value={customStart}
                  onChange={(event) => setCustomStart(event.target.value)}
                  className="px-2.5 py-1.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-umber"
                />
                <span className="text-on-surface-variant text-body-sm">to</span>
                <label className="sr-only" htmlFor="analytics-end-date">End date</label>
                <input
                  id="analytics-end-date"
                  type="date"
                  value={customEnd}
                  onChange={(event) => setCustomEnd(event.target.value)}
                  className="px-2.5 py-1.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-umber"
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setRefreshLabel('');
                setRefreshing(true);
              }}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-md hover:bg-surface-container-low disabled:opacity-60"
              aria-label="Refresh demo snapshot"
            >
              <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true">refresh</span>
              <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={invalidCustomRange || visibleMonths.length === 0}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover shadow-sm disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
              <span>Export Report</span>
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning-container/50 px-gutter-md py-gutter-sm" role="status">
          <span className="material-symbols-outlined mt-0.5 text-[20px] text-warning" aria-hidden="true">science</span>
          <div>
            <p className="font-label text-label-md text-on-warning-container">SIMULATED PROTOTYPE DATA</p>
            <p className="font-body text-body-sm text-on-warning-container">
              This screen uses illustrative sample values from the design, not live API data. Nothing here is an audit, independent verification, or a financial statement.
            </p>
            {refreshLabel && <p className="font-body text-body-xs text-on-warning-container mt-1">{refreshLabel}; the sample figures are unchanged.</p>}
          </div>
        </div>

        {invalidCustomRange && (
          <p className="font-body text-body-sm text-error" role="alert">Choose a start date on or before the end date.</p>
        )}

        <StaggeredList stagger={100} className="flex flex-col gap-gutter-lg">
          {/* Section 1: 6 Overview Cards */}
          <section aria-label="Platform overview metrics — simulated" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md items-stretch">
            <StaggeredList stagger={70} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md items-stretch">
              {demoOverview.map((metric) => {
            const value = metric.label === 'Total Contributions' ? formatLakhs(selectedContributions) : metric.value;
            const detail = metric.label === 'Total Contributions'
              ? (dateRange === 'fy26' ? '+18.4% YoY · demo' : `${visibleMonths.length} monthly buckets · demo`)
              : metric.label === 'Total Activities' && dateRange !== 'fy26'
                ? `${visibleActivities} in selected months · demo`
                : metric.detail;
            return (
              <article key={metric.label} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-xs min-h-32 h-full">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant">{metric.label}</span>
                  <span className={`material-symbols-outlined text-[18px] ${metric.tone}`} aria-hidden="true">{metric.icon}</span>
                </div>
                <p className="font-headline text-headline-md text-umber tabular-nums">{value}</p>
                <span className={`font-label text-label-sm tabular-nums ${metric.detailTone}`}>{detail}</span>
              </article>
            );
          })}
            </StaggeredList>
          </section>

        {/* Section 2: Financial Analytics */}
        <section aria-labelledby="fin-analytics-title" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Monthly Contribution Trend Chart (8 cols) */}
          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 id="fin-analytics-title" className="font-title text-title-lg text-umber">Monthly Contribution Trend</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Sample contribution reports (INR lakhs · simulated)</p>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant">Apr – Dec 2026</span>
            </div>

            <div className="w-full pt-gutter-sm">
              <svg viewBox="0 0 640 210" className="w-full h-52" role="img" aria-label="Monthly contribution bar chart from April to December 2026">
                <line x1="40" y1="20" x2="620" y2="20" stroke="#E6DDD0" strokeDasharray="3 3" />
                <line x1="40" y1="70" x2="620" y2="70" stroke="#E6DDD0" strokeDasharray="3 3" />
                <line x1="40" y1="120" x2="620" y2="120" stroke="#E6DDD0" strokeDasharray="3 3" />
                <line x1="40" y1="170" x2="620" y2="170" stroke="#E6DDD0" />
                <text x="8" y="24" fill="#5E5049" fontSize="11" fontFamily="JetBrains Mono">8L</text>
                <text x="8" y="74" fill="#5E5049" fontSize="11" fontFamily="JetBrains Mono">6L</text>
                <text x="8" y="124" fill="#5E5049" fontSize="11" fontFamily="JetBrains Mono">4L</text>
                <text x="8" y="174" fill="#5E5049" fontSize="11" fontFamily="JetBrains Mono">0</text>
                {/* Bars */}
                <rect x="60" y="110" width="36" height="60" rx="4" fill="#2C221E" />
                <rect x="124" y="92" width="36" height="78" rx="4" fill="#2C221E" />
                <rect x="188" y="100" width="36" height="70" rx="4" fill="#2C221E" />
                <rect x="252" y="74" width="36" height="96" rx="4" fill="#2C221E" />
                <rect x="316" y="84" width="36" height="86" rx="4" fill="#2C221E" />
                <rect x="380" y="54" width="36" height="116" rx="4" fill="#B84A27" />
                <rect x="444" y="42" width="36" height="128" rx="4" fill="#B84A27" />
                <rect x="508" y="64" width="36" height="106" rx="4" fill="#B84A27" />
                <rect x="572" y="34" width="36" height="136" rx="4" fill="#B84A27" />
                {/* Labels */}
                <text x="68" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Apr</text>
                <text x="132" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">May</text>
                <text x="196" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Jun</text>
                <text x="262" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Jul</text>
                <text x="324" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Aug</text>
                <text x="388" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Sep</text>
                <text x="452" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Oct</text>
                <text x="516" y="192" fill="#5E5049" fontSize="11" fontFamily="Plus Jakarta Sans">Nov</text>
                <text x="580" y="192" fill="#2C221E" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans">Dec</text>
              </svg>
            </div>
          </div>

          {/* Financial Summary Card + Fund Pool Distribution (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-lg text-umber">Financial Summary</h2>
              <dl className="flex flex-col gap-2 pt-1">
                <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                  <dt className="font-body text-body-sm text-on-surface-variant">Total Contributions Received</dt>
                  <dd className="font-mono text-mono-sm text-umber tabular-nums">INR 42,50,000</dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                  <dt className="font-body text-body-sm text-on-surface-variant">Total Amount Allocated</dt>
                  <dd className="font-mono text-mono-sm text-umber tabular-nums">INR 38,50,000</dd>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-outline-variant/60">
                  <dt className="font-body text-body-sm text-on-surface-variant">Total Disbursements</dt>
                  <dd className="font-mono text-mono-sm text-umber tabular-nums">INR 24,15,000</dd>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <dt className="font-label text-label-md text-umber">Remaining Available Balance</dt>
                  <dd className="font-mono text-mono-sm text-success font-medium tabular-nums">INR 18,35,000</dd>
                </div>
              </dl>
            </article>

            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm flex-1">
              <h3 className="font-title text-title-md text-umber">Fund Pool Distribution</h3>
              <div className="flex flex-col gap-2.5 pt-1">
                {fundPools.map((pool, i) => (
                  <div key={pool.name}>
                    <div className="flex justify-between text-body-sm pb-1">
                      <span className="text-umber">{pool.name}</span>
                      <span className="font-mono text-mono-sm tabular-nums">{formatLakhs(pool.amount / 100000)}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container-low" role="img" aria-label={`${pool.name}: ${formatLakhs(pool.amount / 100000)} of INR 42.5L`}>
                      <div className={`h-full rounded-full ${pool.color} animate-scale-in`} style={{ width: `${(pool.amount / 4250000) * 100}%`, animationDelay: `${i * 80}ms` }} />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* Section 3 & Section 4: Programme Analytics & Compliance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Section 3: Programme Analytics (6 cols) */}
          <section aria-labelledby="prog-analytics-title" className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 id="prog-analytics-title" className="font-title text-title-lg text-umber">Programme Analytics</h2>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {[
                { value: '19', label: 'Active Programmes' },
                { value: '14', label: 'Completed' },
                { value: '5', label: 'Archived' },
              ].map((item) => (
                <div key={item.label} className="p-gutter-sm rounded bg-surface-container-low">
                  <p className="font-headline text-headline-md text-umber tabular-nums">{item.value}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{item.label}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <p className="font-label text-label-md text-umber">Sample Activity Submissions by Category</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-24 font-body text-body-sm text-on-surface-variant shrink-0">Education</span>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-container-low"><div className="h-full rounded-full bg-primary animate-scale-in" style={{ width: '82%', animationDelay: '100ms' }} /></div>
                  <span className="font-mono text-mono-sm text-umber tabular-nums w-10 text-right">48</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-24 font-body text-body-sm text-on-surface-variant shrink-0">Food</span>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-container-low"><div className="h-full rounded-full bg-umber animate-scale-in" style={{ width: '68%', animationDelay: '200ms' }} /></div>
                  <span className="font-mono text-mono-sm text-umber tabular-nums w-10 text-right">39</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-24 font-body text-body-sm text-on-surface-variant shrink-0">Bio-Diversity</span>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-container-low"><div className="h-full rounded-full bg-success animate-scale-in" style={{ width: '44%', animationDelay: '300ms' }} /></div>
                  <span className="font-mono text-mono-sm text-umber tabular-nums w-10 text-right">25</span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <span className="w-24 font-body text-body-sm text-on-surface-variant shrink-0">Healthcare</span>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-container-low"><div className="h-full rounded-full bg-secondary animate-scale-in" style={{ width: '28%', animationDelay: '400ms' }} /></div>
                  <span className="font-mono text-mono-sm text-umber tabular-nums w-10 text-right">16</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Compliance Overview (6 cols) */}
          <section aria-labelledby="comp-overview-title" className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h2 id="comp-overview-title" className="font-title text-title-lg text-umber">Compliance Overview</h2>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center">
              <div className="sm:col-span-5 flex items-center justify-center">
                <svg viewBox="0 0 140 140" className="w-36 h-36" role="img" aria-label="Compliance status doughnut chart">
                  <circle cx="70" cy="70" r="52" fill="none" stroke="#EAE1D5" strokeWidth="18" />
                  <circle cx="70" cy="70" r="52" fill="none" stroke="#115E3B" strokeWidth="18" strokeDasharray="210 327" strokeDashoffset="0" transform="rotate(-90 70 70)" />
                  <circle cx="70" cy="70" r="52" fill="none" stroke="#9A6700" strokeWidth="18" strokeDasharray="75 327" strokeDashoffset="-210" transform="rotate(-90 70 70)" />
                  <circle cx="70" cy="70" r="52" fill="none" stroke="#991B1B" strokeWidth="18" strokeDasharray="42 327" strokeDashoffset="-285" transform="rotate(-90 70 70)" />
                  <text x="70" y="68" textAnchor="middle" fill="#2C221E" fontSize="18" fontWeight="700" fontFamily="Lora">64%</text>
                  <text x="70" y="84" textAnchor="middle" fill="#5E5049" fontSize="10" fontFamily="Plus Jakarta Sans">Sample</text>
                </svg>
              </div>
              <div className="sm:col-span-7 grid grid-cols-2 gap-gutter-sm">
                <div className="p-gutter-sm rounded bg-success-container/60 border border-success/20">
                  <p className="font-headline text-headline-md text-on-success-container tabular-nums">9</p>
                  <p className="font-label text-label-sm text-on-success-container">Checks marked compliant</p>
                </div>
                <div className="p-gutter-sm rounded bg-warning-container/70 border border-warning/20">
                  <p className="font-headline text-headline-md text-on-warning-container tabular-nums">3</p>
                  <p className="font-label text-label-sm text-on-warning-container">Pending Registrations</p>
                </div>
                <div className="p-gutter-sm rounded bg-error-container/70 border border-error/20">
                  <p className="font-headline text-headline-md text-on-error-container tabular-nums">2</p>
                  <p className="font-label text-label-sm text-on-error-container">Rejected Filings</p>
                </div>
                <div className="p-gutter-sm rounded bg-surface-container-low border border-outline-variant">
                  <p className="font-headline text-headline-md text-umber tabular-nums">4</p>
                  <p className="font-label text-label-sm text-on-surface-variant">Pending Reviews</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Section 5: Recent Platform Activity */}
        <section aria-labelledby="recent-activity-title" className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="p-gutter-lg border-b border-outline-variant flex items-center justify-between">
            <h2 id="recent-activity-title" className="font-title text-title-lg text-umber">Recent Platform Activity</h2>
            <span className="font-label text-label-sm text-on-surface-variant">Latest 4 Events</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activity Description</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Related Organisation</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">User</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {sampleEvents.map((event, i) => (
                  <tr key={`${event.description}-${event.date}`} className="hover:bg-surface-container-low/60 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-umber">{event.description}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-sm text-umber">{event.org}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">{event.user}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums">{event.date}</td>
                    <td className="px-gutter-md py-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        event.tone === 'success' ? 'bg-success-container text-on-success-container' :
                          event.tone === 'warning' ? 'bg-warning-container text-on-warning-container' :
                            'bg-error-container text-on-error-container'
                      }`}>
                        {event.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        </StaggeredList>
      </div>
    </PageLayout>
  );
}

export default AdminAnalyticsPage;

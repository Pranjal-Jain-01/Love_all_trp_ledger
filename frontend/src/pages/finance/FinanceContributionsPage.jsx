import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { SlideUp, StaggeredList, ScaleIn, Skeleton } from '../../components/animations';

export function FinanceContributionsPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { logout } = useAuth();

  // ---- Records (simulated) ----
  const [records, setRecords] = useState([
    {
      id: 'CONT-SIM-001',
      ref: 'DONOR-REF-001',
      origin: 'DOMESTIC',
      nature: 'GENERAL',
      category: 'DONATION',
      pool: 'EDUCATION',
      amount: 100000,
      amountFormatted: '₹1,00,000',
      date: '18 Dec 2026',
      status: 'RECEIVED',
      allocated: 0,
      programmes: 'None yet (awaiting allocation stage)',
      docName: 'remittance-advice-001.pdf',
      docMeta: 'Bank Remittance Advice · 18 Dec 2026',
      history: [
        { title: 'Contribution recorded', time: '18 Dec 2026 · 10:15 IST' },
        { title: 'Classification completed (DOMESTIC · GENERAL · DONATION)', time: '18 Dec 2026 · 10:15 IST' },
      ],
    },
    {
      id: 'CONT-SIM-002',
      ref: 'CSR-REF-002',
      origin: 'DOMESTIC',
      nature: 'GENERAL',
      category: 'CSR',
      pool: 'HEALTHCARE',
      amount: 250000,
      amountFormatted: '₹2,50,000',
      date: '17 Dec 2026',
      status: 'ALLOCATED',
      allocated: 250000,
      programmes: 'PRG-HEALTH-04 (Mobile Maternal Clinics)',
      docName: 'csr-tranche-confirmation-002.pdf',
      docMeta: 'CSR Remittance Confirmation · 17 Dec 2026',
      history: [
        { title: 'Contribution recorded', time: '17 Dec 2026 · 11:30 IST' },
        { title: 'Classification completed (DOMESTIC · GENERAL · CSR)', time: '17 Dec 2026 · 11:30 IST' },
        { title: 'Allocation created to HEALTHCARE pool', time: '17 Dec 2026 · 15:40 IST' },
      ],
    },
    {
      id: 'CONT-SIM-003',
      ref: 'DONOR-REF-003',
      origin: 'DOMESTIC',
      nature: 'CORPUS',
      category: 'DONATION',
      pool: 'FOOD',
      amount: 75000,
      amountFormatted: '₹75,000',
      date: '16 Dec 2026',
      status: 'RECEIVED',
      allocated: 0,
      programmes: 'None yet (awaiting allocation stage)',
      docName: 'corpus-endowment-note-003.pdf',
      docMeta: 'Corpus Receipt · 16 Dec 2026',
      history: [
        { title: 'Contribution recorded', time: '16 Dec 2026 · 09:45 IST' },
        { title: 'Classification completed (DOMESTIC · CORPUS · DONATION)', time: '16 Dec 2026 · 09:45 IST' },
      ],
    },
    {
      id: 'CONT-SIM-004',
      ref: 'MEMBER-REF-004',
      origin: 'DOMESTIC',
      nature: 'GENERAL',
      category: 'MEMBERSHIP_FEE',
      pool: 'OPERATIONS',
      amount: 5000,
      amountFormatted: '₹5,000',
      date: '15 Dec 2026',
      status: 'PENDING_REVIEW',
      allocated: 0,
      programmes: 'Pending classification review',
      docName: 'membership-dues-004.pdf',
      docMeta: 'Membership Fee Receipt · 15 Dec 2026',
      history: [
        { title: 'Contribution recorded', time: '15 Dec 2026 · 14:20 IST' },
        { title: 'Flagged for classification verification', time: '15 Dec 2026 · 14:22 IST' },
      ],
    },
  ]);

  // ---- View state (data / empty / loading / error) ----
  const [currentViewState, setCurrentViewState] = useState('data');

  // ---- Status / feedback banner ----
  const [statusBannerOpen, setStatusBannerOpen] = useState(false);
  const [statusBannerText, setStatusBannerText] = useState('');
  const [statusBannerVariant, setStatusBannerVariant] = useState('success');

  // ---- Filters ----
  const [filterSearch, setFilterSearch] = useState('');
  const [filterOrigin, setFilterOrigin] = useState('ALL');
  const [filterNature, setFilterNature] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPool, setFilterPool] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showFilterControls, setShowFilterControls] = useState(false);

  // ---- Record modal ----
  const [recordModalOpen, setRecordModalOpen] = useState(false);
  const [formError, setFormError] = useState(null);
  const [inpId, setInpId] = useState('');
  const [inpRef, setInpRef] = useState('');
  const [inpAmount, setInpAmount] = useState('');
  const [inpDesc, setInpDesc] = useState('');
  const [inpOrigin, setInpOrigin] = useState('');
  const [inpNature, setInpNature] = useState('');
  const [inpCategory, setInpCategory] = useState('');
  const [inpPool, setInpPool] = useState('');

  // ---- Details drawer ----
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState(null);

  // ---- Helpers ----
  const formatINR = (num) => '₹' + Number(num).toLocaleString('en-IN');

  const statusBadgeClass = (status) => {
    if (status === 'RECEIVED' || status === 'ALLOCATED') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'PENDING_REVIEW') {
      return 'bg-warning-container text-on-warning-container';
    }
    return 'bg-error-container text-on-error-container';
  };

  const filtered = records.filter((r) => {
    const searchVal = filterSearch.trim().toLowerCase();
    if (searchVal && !r.id.toLowerCase().includes(searchVal) && !r.ref.toLowerCase().includes(searchVal)) return false;
    if (filterOrigin !== 'ALL' && r.origin !== filterOrigin) return false;
    if (filterNature !== 'ALL' && r.nature !== filterNature) return false;
    if (filterCategory !== 'ALL' && r.category !== filterCategory) return false;
    if (filterPool !== 'ALL' && r.pool !== filterPool) return false;
    if (filterStatus !== 'ALL' && r.status !== filterStatus) return false;
    return true;
  });

  const openRecordModal = () => {
    setFormError(null);
    setInpId('CONT-SIM-00' + (records.length + 1));
    setInpRef('');
    setInpAmount('');
    setInpDesc('');
    setInpOrigin('');
    setInpNature('');
    setInpCategory('');
    setInpPool('');
    setRecordModalOpen(true);
  };

  const handleRecordSubmit = (e) => {
    e.preventDefault();
    const ref = inpRef.trim();
    const amt = Number(inpAmount);

    if (!ref) {
      setFormError('Please provide a synthetic or authorised Source Reference.');
      return;
    }
    if (records.some((r) => r.ref.toLowerCase() === ref.toLowerCase())) {
      setFormError('Duplicate contribution reference detected. Each receipt must have a unique source reference.');
      return;
    }
    if (!amt || amt <= 0) {
      setFormError('Contribution amount must be greater than zero (INR).');
      return;
    }
    if (!inpOrigin || !inpNature || !inpCategory || !inpPool) {
      setFormError('Please select Fund Origin, Donation Nature, Funding Category, and Purpose Pool.');
      return;
    }

    const newId = inpId;
    const newRecord = {
      id: newId,
      ref,
      origin: inpOrigin,
      nature: inpNature,
      category: inpCategory,
      pool: inpPool,
      amount: amt,
      amountFormatted: formatINR(amt),
      date: '20 Dec 2026',
      status: 'RECEIVED',
      allocated: 0,
      programmes: 'None yet (awaiting allocation stage)',
      docName: 'remittance-advice-new.pdf',
      docMeta: 'Remittance Advice · 20 Dec 2026',
      history: [
        { title: 'Contribution recorded', time: '20 Dec 2026 · Just now' },
        { title: `Classification completed (${inpOrigin} · ${inpNature} · ${inpCategory})`, time: '20 Dec 2026 · Just now' },
      ],
    };

    setRecords([newRecord, ...records]);
    setRecordModalOpen(false);
    setCurrentViewState('data');
    setStatusBannerText(`Contribution ${newId} (${formatINR(amt)}) recorded and classified under ${inpPool}.`);
    setStatusBannerVariant('success');
    setStatusBannerOpen(true);
  };

  const handleDraftRecord = () => {
    setRecordModalOpen(false);
    setStatusBannerText('Draft contribution saved locally for review.');
    setStatusBannerVariant('success');
    setStatusBannerOpen(true);
  };

  const handleExport = () => {
    setStatusBannerText('Simulated contribution records prepared for CSV export.');
    setStatusBannerVariant('success');
    setStatusBannerOpen(true);
  };

  const handleRetry = () => {
    setCurrentViewState('data');
  };

  const clearFilters = () => {
    setFilterSearch('');
    setFilterOrigin('ALL');
    setFilterNature('ALL');
    setFilterCategory('ALL');
    setFilterPool('ALL');
    setFilterStatus('ALL');
  };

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
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">
              Finance Officer
            </p>
            <nav aria-label="Finance Officer navigation" className="flex flex-col gap-1">
              <a
                href="/finance-dashboard"
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Finance Dashboard</span>
              </a>
              <a
                href="/finance-contributions"
                aria-current="page"
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">savings</span>
                <span>Incoming Contributions</span>
              </a>
              <a
                href="/finance-transfers"
                className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
              >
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
          <button
            type="button"
            onClick={() => Promise.resolve(logout()).catch(() => {})}
            className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Switch Role / Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div
        id="mobile-drawer"
        hidden={!isMobileMenuOpen}
        className="fixed inset-0 z-40 lg:hidden"
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <div className="fixed inset-0 bg-umber/60" onClick={(e) => e.stopPropagation()} />
        <aside
          className="relative w-[260px] max-w-[85vw] h-full bg-umber text-on-umber flex flex-col justify-between z-50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col">
            <div className="h-16 px-gutter-md flex items-center justify-between border-b border-on-umber/10">
              <span className="font-title text-title-md text-on-umber">LoveAll Ledger</span>
              <button
                type="button"
                aria-label="Close navigation menu"
                className="p-1.5 rounded text-umber-container hover:bg-umber-hover cursor-pointer"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
              </button>
            </div>
            <nav aria-label="Mobile Finance Officer navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a
                href="/finance-dashboard"
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Finance Dashboard
              </a>
              <a
                href="/finance-contributions"
                aria-current="page"
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Incoming Contributions
              </a>
              <a
                href="/finance-transfers"
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Allocations & Transfers
              </a>
            </nav>
          </div>
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-umber hover:bg-surface-container-low cursor-pointer"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
              <a
                href="/finance-dashboard"
                className="text-on-surface-variant hover:text-primary hidden sm:inline"
              >
                Finance Officer
              </a>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">
                chevron_right
              </span>
              <span className="font-label text-label-lg text-umber truncate">Incoming Contributions</span>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
              SIMULATED DATA
            </span>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">
                AD
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Arjun Deshmukh</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">
                  Finance Officer
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content (right side) */}
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {/* Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-lg text-umber">Incoming Contributions</h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                  SIMULATED DATA
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                Record and manage funds received by your organisation with transparent
                classification and allocation tracking.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
              <button
                id="export-btn"
                type="button"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-lg transition-colors cursor-pointer"
                onClick={handleExport}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
                <span>Export Records</span>
              </button>
              <button
                id="open-record-btn"
                type="button"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg shadow-sm transition-colors cursor-pointer"
                onClick={openRecordModal}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
                <span>Record Contribution</span>
              </button>
            </div>
          </section>

          {/* Status / Feedback Banner */}
          {statusBannerOpen && (
            <ScaleIn duration={400} delay={50}>
              <div
                id="status-banner"
              className={`bg-${statusBannerVariant}-container border border-${statusBannerVariant}/30 text-on-${statusBannerVariant}-container rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm`}
            >
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[20px] shrink-0"
                  aria-hidden="true"
                >
                  {statusBannerVariant === 'error' ? 'error' : 'check_circle'}
                </span>
                <p id="status-banner-text" className="font-label text-label-md">
                  {statusBannerText}
                </p>
              </div>
              <button
                id="dismiss-banner-btn"
                type="button"
                className="font-label text-label-md underline self-start sm:self-auto cursor-pointer"
                onClick={() => setStatusBannerOpen(false)}
              >
                Dismiss
              </button>
            </div>
            </ScaleIn>
          )}

          {/* 4 Financial Overview Cards */}
          <StaggeredList stagger={70} aria-label="Financial Overview" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Total Contributions Received</span>
                <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">account_balance</span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹12,50,000</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Across all funding categories. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
                </p>
              </div>
            </article>
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">General Donations</span>
                <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">volunteer_activism</span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹6,00,000</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  General donation contributions. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
                </p>
              </div>
            </article>
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Corpus Donations</span>
                <div className="w-8 h-8 rounded bg-umber-container text-on-umber-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">savings</span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹3,50,000</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Corpus contributions. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
                </p>
              </div>
            </article>
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface-variant">Pending Classification</span>
                <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">pending_actions</span>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-headline text-title-lg sm:text-headline-md text-umber tabular-nums">₹1,00,000</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Requires classification or review. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
                </p>
              </div>
            </article>
          </StaggeredList>

          {/* Filter & Search Section */}
          <section aria-label="Filter contributions" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
                <div className="relative flex-1 max-w-md">
                  <span
                    className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    id="filter-search"
                    type="search"
                    placeholder="Search by Contribution ID or Source Reference..."
                    aria-label="Search by contribution ID or source reference"
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-surface text-body-sm text-umber placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <button
                  id="mobile-filter-toggle"
                  type="button"
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-umber font-label text-label-md cursor-pointer shrink-0"
                  onClick={() => setShowFilterControls((prev) => !prev)}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
                  <span>Filters</span>
                </button>
              </div>
              <div className="hidden lg:flex items-center gap-gutter-sm">
                <button
                  id="clear-filters-btn"
                  type="button"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container-low font-label text-label-md transition-colors cursor-pointer"
                  onClick={clearFilters}
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">filter_alt_off</span>
                  <span>Clear All Filters</span>
                </button>
              </div>
            </div>

            {/* Filter Dropdowns Grid */}
            <div
              id="filter-controls"
              className={`hidden lg:grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter-sm ${showFilterControls ? 'grid' : 'hidden'}`}
            >
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-date" className="font-label text-label-sm text-on-surface-variant">
                  Date Range
                </label>
                <select
                  id="filter-date"
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Dates (Dec 2026)</option>
                  <option value="7D">Last 7 Days</option>
                  <option value="30D">Last 30 Days</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-origin" className="font-label text-label-sm text-on-surface-variant">
                  Fund Origin
                </label>
                <select
                  id="filter-origin"
                  value={filterOrigin}
                  onChange={(e) => setFilterOrigin(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Origins</option>
                  <option value="DOMESTIC">DOMESTIC</option>
                  <option value="FOREIGN">FOREIGN</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-nature" className="font-label text-label-sm text-on-surface-variant">
                  Donation Nature
                </label>
                <select
                  id="filter-nature"
                  value={filterNature}
                  onChange={(e) => setFilterNature(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Natures</option>
                  <option value="GENERAL">GENERAL</option>
                  <option value="CORPUS">CORPUS</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-category" className="font-label text-label-sm text-on-surface-variant">
                  Funding Category
                </label>
                <select
                  id="filter-category"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Categories</option>
                  <option value="CSR">CSR</option>
                  <option value="DONATION">DONATION</option>
                  <option value="MEMBERSHIP_FEE">MEMBERSHIP_FEE</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-pool" className="font-label text-label-sm text-on-surface-variant">
                  Purpose Pool
                </label>
                <select
                  id="filter-pool"
                  value={filterPool}
                  onChange={(e) => setFilterPool(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Pools</option>
                  <option value="FOOD">FOOD</option>
                  <option value="EDUCATION">EDUCATION</option>
                  <option value="HEALTHCARE">HEALTHCARE</option>
                  <option value="BIO_DIVERSITY">BIO_DIVERSITY</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label htmlFor="filter-status" className="font-label text-label-sm text-on-surface-variant">
                  Status
                </label>
                <select
                  id="filter-status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="RECEIVED">RECEIVED</option>
                  <option value="ALLOCATED">ALLOCATED</option>
                  <option value="PENDING_REVIEW">PENDING_REVIEW</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>
          </section>

          {/* Incoming Contributions Table Section */}
          <section aria-label="All Incoming Contributions" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
            <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-umber">All Incoming Contributions</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  View and manage contribution records received by your organisation.
                </p>
              </div>

              {/* View State Preview Controls */}
              <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded border border-outline-variant">
                {['data', 'empty', 'loading', 'error'].map((state) => {
                  const active = currentViewState === state;
                  return (
                    <button
                      key={state}
                      type="button"
                      data-view-state={state}
                      onClick={() => setCurrentViewState(state)}
                      className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer ${active ? 'bg-surface-container-lowest text-umber shadow-sm' : 'text-on-surface-variant'}`}
                    >
                      {state === 'data' ? 'Records (4)' : state.charAt(0).toUpperCase() + state.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>

            {currentViewState === 'loading' && (
              <div id="loading-state" className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
                <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
                <p className="font-title text-title-md text-umber">Loading contribution records...</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Fetching classified incoming receipts and purpose pool balances.
                </p>
              </div>
            )}

            {currentViewState === 'error' && (
              <ScaleIn duration={400} delay={50}>
                <div id="error-state" className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
                <div className="w-12 h-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]" aria-hidden="true">error</span>
                </div>
                <h3 className="font-title text-title-md text-umber">Unable to load contribution records</h3>
                <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                  The finance ledger service could not be reached. Your existing recorded contributions remain safely stored. Please retry in a moment.
                </p>
                <button
                  id="retry-load-btn"
                  type="button"
                  className="mt-2 inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-md cursor-pointer"
                  onClick={handleRetry}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
                  <span>Retry Loading</span>
                </button>
              </div>
              </ScaleIn>
            )}

            {(currentViewState === 'data' || currentViewState === 'empty') && (
              <>
                {(currentViewState === 'empty' || filtered.length === 0) && (
                  <ScaleIn duration={400} delay={50}>
                    <div id="empty-state" className="p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm">
                    <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
                      <span className="material-symbols-outlined text-[24px]" aria-hidden="true">savings</span>
                    </div>
                    <h3 className="font-title text-title-md text-umber">No contributions received</h3>
                    <p className="font-body text-body-sm text-on-surface-variant max-w-md">
                      No incoming contribution records match your current filters or organisation ledger. Record a new contribution to begin tracking fund classifications and pool allocations.
                    </p>
                    <button
                      id="empty-record-btn"
                      type="button"
                      className="mt-2 inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md cursor-pointer"
                      onClick={openRecordModal}
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
                      <span>Record Contribution</span>
                    </button>
                  </div>
                  </ScaleIn>
                )}

                {currentViewState === 'data' && filtered.length > 0 && (
                  <>
                    {/* Desktop Table */}
                    <div id="table-container" className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-surface-container-low border-b border-outline-variant">
                          <tr>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Contribution ID
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Source Ref
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Origin
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Nature
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Category
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Purpose Pool
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">
                              Amount
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Date
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                              Status
                            </th>
                            <th scope="col" className="px-2.5 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody id="contributions-tbody" className="divide-y divide-outline-variant">
                          {filtered.map((r, i) => (
                            <tr
                              key={r.id}
                              data-record-id={r.id}
                              className="animate-slide-up hover:bg-surface-container-low/60 transition-colors cursor-pointer text-right"
                              style={{ animationDelay: `${i * 50}ms` }}
                              onClick={() => setActiveRecord(r)}
                            >
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{r.id}</td>
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">{r.ref}</td>
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-umber">{r.origin}</td>
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-umber">{r.nature}</td>
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-umber">{r.category}</td>
                              <td className="px-2.5 py-3">
                                <span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">
                                  {r.pool}
                                </span>
                              </td>
                              <td className="px-2.5 py-3 font-mono text-mono-sm text-umber tabular-nums whitespace-nowrap">
                                {r.amountFormatted}
                              </td>
                              <td className="px-2.5 py-3 font-body text-body-sm text-on-surface-variant whitespace-nowrap">{r.date}</td>
                              <td className="px-2.5 py-3">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass(r.status)}`}>
                                  {r.status}
                                </span>
                              </td>
                              <td className="px-2.5 py-3">
                                <button type="button" className="font-label text-label-md text-primary hover:underline cursor-pointer">
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Stacked Cards */}
                    <div id="mobile-cards-container" className="md:hidden divide-y divide-outline-variant">
                      {filtered.map((r) => (
                        <article
                          key={r.id}
                          data-record-id={r.id}
                          className="p-gutter-md flex flex-col gap-2 cursor-pointer"
                          onClick={() => setActiveRecord(r)}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-mono-sm text-umber">{r.id}</span>
                            <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass(r.status)}`}>
                              {r.status}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono text-mono-sm text-on-surface-variant">{r.ref}</span>
                            <span className="font-title text-title-md text-umber tabular-nums">{r.amountFormatted}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">{r.origin}</span>
                            <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">{r.nature}</span>
                            <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">{r.category}</span>
                            <span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">{r.pool}</span>
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <span className="font-body text-body-sm text-on-surface-variant">{r.date}</span>
                            <button type="button" className="font-label text-label-md text-primary">
                              View Details →
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </section>

          {/* Fund Classification & Purpose-Based Fund Pools */}
          <section id="purpose-pools-section" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Classification Dimensions */}
            <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div>
                <h2 className="font-title text-title-lg text-umber">Fund Classification Dimensions</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Each contribution retains its original, separate classification across three independent dimensions.
                </p>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Dimension 1 · Fund Origin
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-umber">DOMESTIC</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-mono-sm">FOREIGN</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Foreign origin is preserved for applicable compliance checks.
                  </p>
                </div>
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Dimension 2 · Donation Nature
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-umber">GENERAL</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-umber-container text-on-umber-container font-mono text-mono-sm">CORPUS</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Distinguishes spendable general funds from permanent corpus endowments.
                  </p>
                </div>
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Dimension 3 · Funding Category
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-umber">CSR</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-umber">DONATION</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-umber">MEMBERSHIP_FEE</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    One receipt holds one original category; membership fees are never split.
                  </p>
                </div>
              </div>
            </div>

            {/* Purpose-Based Fund Pools */}
            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-lg text-umber">Purpose-Based Fund Pools</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                    Contribution receipt and subsequent pool allocation are tracked as distinct ledger stages.
                  </p>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm self-start">
                  5 Approved Pools
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter-sm">
                <article className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-mono text-mono-sm">FOOD</span>
                    <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">restaurant</span>
                  </div>
                  <p className="font-title text-title-md text-umber tabular-nums">₹3,25,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Nutrition & grain security (SIMULATED)</p>
                </article>
                <article className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-mono text-mono-sm">EDUCATION</span>
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">school</span>
                  </div>
                  <p className="font-title text-title-md text-umber tabular-nums">₹4,00,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Rural STEM & literacy labs (SIMULATED)</p>
                </article>
                <article className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container font-mono text-mono-sm">HEALTHCARE</span>
                    <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">medical_services</span>
                  </div>
                  <p className="font-title text-title-md text-umber tabular-nums">₹3,50,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Maternal & mobile clinics (SIMULATED)</p>
                </article>
                <article className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-umber-container text-on-umber-container font-mono text-mono-sm">BIO_DIVERSITY</span>
                    <span className="material-symbols-outlined text-[18px] text-umber" aria-hidden="true">forest</span>
                  </div>
                  <p className="font-title text-title-md text-umber tabular-nums">₹1,25,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Watershed & ecology care (SIMULATED)</p>
                </article>
                <article className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-1.5 sm:col-span-2 xl:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-mono text-mono-sm">OPERATIONS</span>
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">settings_suggest</span>
                  </div>
                  <p className="font-title text-title-md text-umber tabular-nums">₹50,000</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Core administration & membership dues (SIMULATED)</p>
                </article>
              </div>
            </div>
          </section>
        </main>
      </div>

    {/* Record New Contribution Modal */}
    <ScaleIn duration={400} delay={50}>
      <div
        id="record-modal"
        hidden={!recordModalOpen}
        className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
        aria-modal="true"
        role="dialog"
        aria-labelledby="record-modal-title"
      >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setRecordModalOpen(false)}
      />
      <div
        className="relative w-full max-w-md bg-surface-container-lowest border border-outline-variant rounded-md shadow-xl overflow-hidden z-10 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-gutter-md py-gutter-lg bg-primary text-on-primary flex items-center justify-between">
          <div>
            <h2 id="record-modal-title" className="font-title text-title-lg">
              Record New Contribution
            </h2>
            <p className="font-body text-body-sm text-on-primary/80 mt-0.5">
              Simulate recording a receipt and classifying it into purpose pools.
            </p>
          </div>
          <button
            type="button"
            className="p-2 rounded text-on-primary hover:bg-white/10 cursor-pointer"
            onClick={() => setRecordModalOpen(false)}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-gutter-md md:p-gutter-lg flex-1 overflow-y-auto">
          {formError && (
            <div className="mb-gutter-md rounded border border-error-container/30 bg-error-container text-on-error-container p-gutter-sm flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                error
              </span>
              <p className="font-body text-body-sm">{formError}</p>
            </div>
          )}
          <form id="record-form" onSubmit={handleRecordSubmit} className="space-y-gutter-sm">
            <div className="flex flex-col gap-1">
              <label htmlFor="inp-ref" className="font-label text-label-sm text-umber uppercase tracking-wider">
                Source Reference
              </label>
              <input
                id="inp-ref"
                type="text"
                placeholder="e.g. DONOR-REF-005"
                value={inpRef}
                onChange={(e) => setInpRef(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="inp-amount" className="font-label text-label-sm text-umber uppercase tracking-wider">
                Amount (INR)
              </label>
              <input
                id="inp-amount"
                type="number"
                min="0"
                step="100"
                placeholder="0"
                value={inpAmount}
                onChange={(e) => setInpAmount(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="inp-desc" className="font-label text-label-sm text-umber uppercase tracking-wider">
                Description / Memo
              </label>
              <input
                id="inp-desc"
                type="text"
                placeholder="Optional memo for this receipt"
                value={inpDesc}
                onChange={(e) => setInpDesc(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-umber uppercase tracking-wider">
                  Fund Origin
                </label>
                <select
                  id="inp-origin"
                  value={inpOrigin}
                  onChange={(e) => setInpOrigin(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select Origin</option>
                  <option value="DOMESTIC">DOMESTIC</option>
                  <option value="FOREIGN">FOREIGN</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-umber uppercase tracking-wider">
                  Donation Nature
                </label>
                <select
                  id="inp-nature"
                  value={inpNature}
                  onChange={(e) => setInpNature(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select Nature</option>
                  <option value="GENERAL">GENERAL</option>
                  <option value="CORPUS">CORPUS</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-umber uppercase tracking-wider">
                  Funding Category
                </label>
                <select
                  id="inp-category"
                  value={inpCategory}
                  onChange={(e) => setInpCategory(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select Category</option>
                  <option value="CSR">CSR</option>
                  <option value="DONATION">DONATION</option>
                  <option value="MEMBERSHIP_FEE">MEMBERSHIP_FEE</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-umber uppercase tracking-wider">
                  Purpose Pool
                </label>
                <select
                  id="inp-pool"
                  value={inpPool}
                  onChange={(e) => setInpPool(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select Pool</option>
                  <option value="FOOD">FOOD</option>
                  <option value="EDUCATION">EDUCATION</option>
                  <option value="HEALTHCARE">HEALTHCARE</option>
                  <option value="BIO_DIVERSITY">BIO_DIVERSITY</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </div>
            </div>
            {inpOrigin === 'FOREIGN' && (
              <div className="mt-gutter-sm rounded border border-warning-container/30 bg-warning-container p-gutter-sm flex flex-col gap-gutter-sm">
                <p className="font-label text-label-sm text-on-warning-container font-semibold">
                  Foreign Origin — Compliance Note
                </p>
                <p className="font-body text-body-sm text-on-warning-container">
                  Receipts marked FOREIGN are retained for applicable
                  compliance checks before allocation to purpose pools.
                </p>
              </div>
            )}
          </form>
        </div>
        <div className="px-gutter-md py-gutter-lg bg-surface-container-low border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            className="px-gutter-md py-2 rounded border border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer"
            onClick={() => setRecordModalOpen(false)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-gutter-md py-2 rounded bg-umber text-on-umber hover:bg-primary hover:text-on-primary font-label text-label-md cursor-pointer transition-colors"
            onClick={handleDraftRecord}
          >
            Save Draft
          </button>
          <button
            type="submit"
            className="px-gutter-md py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md shadow-sm cursor-pointer transition-colors"
          >
            Record Contribution
          </button>
        </div>
      </div>
      </div>
    </ScaleIn>

    {/* Contribution Details Drawer */}
    <ScaleIn duration={400} delay={50}>
      <div
        id="details-drawer"
        hidden={!detailsDrawerOpen}
        className="fixed inset-0 z-50 flex items-center justify-end p-gutter-md"
        aria-modal="true"
        role="dialog"
        aria-labelledby="drawer-title"
      >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm"
        onClick={() => setDetailsDrawerOpen(false)}
      />
      <aside
        className="relative w-full max-w-[420px] h-full bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
          <div>
            <h2 id="drawer-title" className="font-title text-title-lg text-umber">
              Contribution Details
            </h2>
            <p className="font-mono text-mono-sm text-on-surface-variant mt-0.5">
              {activeRecord?.id} · {activeRecord?.ref}
            </p>
          </div>
          <button
            type="button"
            className="p-2 rounded text-on-surface hover:bg-surface-container-low cursor-pointer"
            onClick={() => setDetailsDrawerOpen(false)}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-gutter-lg flex-1 overflow-y-auto space-y-gutter-md">
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Contribution Amount
              </p>
              <p className="font-headline text-title-lg text-umber tabular-nums">
                {activeRecord?.amountFormatted}
              </p>
            </div>
            <div className="flex flex-col gap-1 text-right">
              <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Recorded On
              </p>
              <p className="font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                {activeRecord?.date}
              </p>
            </div>
            <div className="col-span-2 flex flex-col gap-1">
              <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Classification
              </p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">
                  {activeRecord?.origin}
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">
                  {activeRecord?.nature}
                </span>
                <span className="px-2 py-0.5 rounded bg-surface-container-low font-mono text-mono-sm text-umber">
                  {activeRecord?.category}
                </span>
                <span className="px-2 py-0.5 rounded bg-primary-container font-mono text-mono-sm text-on-primary-container">
                  {activeRecord?.pool}
                </span>
              </div>
            </div>
            <div className="col-span-2 flex items-center gap-2">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Status
              </span>
              <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadgeClass(activeRecord?.status)}`}>
                {activeRecord?.status}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
              Linked Programme
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {activeRecord?.programmes}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
              Source Document
            </p>
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">
                description
              </span>
              <div>
                <p className="font-mono text-mono-sm text-umber">{activeRecord?.docName}</p>
                <p className="font-body text-body-xs text-on-surface-variant/70">
                  {activeRecord?.docMeta}
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-outline-variant pt-gutter-md">
            <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider mb-gutter-sm">
              Classification History
            </p>
            <div className="flex flex-col gap-gutter-sm">
              {(activeRecord?.history || []).map((h, i) => (
                <div key={i} className="flex items-start gap-gutter-sm font-body text-body-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-[4px]" aria-hidden="true" />
                  <div>
                    <p className="text-umber">{h.title}</p>
                    <p className="font-mono text-mono-sm text-outline">{h.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="px-gutter-lg py-gutter-md border-t border-outline-variant flex items-center justify-end gap-gutter-sm">
          <button
            type="button"
            className="px-gutter-md py-2 rounded border border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-low font-label text-label-md cursor-pointer"
            onClick={() => setDetailsDrawerOpen(false)}
          >
            Close
          </button>
          <button
            type="button"
            className="px-gutter-md py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md shadow-sm cursor-pointer transition-colors"
          >
            Mark as Allocated
          </button>
          <button
            type="button"
            className="px-gutter-md py-2 rounded bg-surface-container-low text-on-surface-variant hover:bg-surface-container-low font-label text-label-md cursor-pointer"
          >
            Request Reclassification
          </button>
        </div>
      </aside>
      </div>
    </ScaleIn>

      </div>
    </SlideUp>
  );

}

export default FinanceContributionsPage;

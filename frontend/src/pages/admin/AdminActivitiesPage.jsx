import { useState, useMemo, useCallback } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList } from '../../components/animations';

/**
 * AdminActivitiesPage - Activity Management page for NGO Admin
 * Converts the Stitch Activity Management design into a React component.
 * All data is SIMULATED — no real donor/beneficiary/personal data exposed.
 */

const ACTIVITIES = [
  {
    id: 'ACT-SIM-001',
    title: 'STEM Learning Session',
    programme: 'Rural STEM Bridge Labs',
    pool: 'EDUCATION',
    type: 'Training & Session',
    worker: 'FW-SIM-024',
    workerName: 'Field Coordinator #24',
    workerRole: 'STEM Facilitator',
    date: '19 Dec 2026',
    time: '10:00 – 12:30 IST',
    opStatus: 'COMPLETED',
    verStatus: 'APPROVED',
    desc: 'Hands-on robotics and solar circuit lab conducted for Grade 8 students at Wardha Learning Centre.',
    qtyDone: 36,
    qtyTarget: 35,
    unit: 'Students Attended',
    progress: 100,
    evidence: [
      { name: 'stem-session-roster-001.jpg', type: 'Session Photo (SIMULATED)', date: '19 Dec 2026', ref: 'EVD-SIM-101', status: 'APPROVED' },
      { name: 'attendance-sheet-001.jpg', type: 'Attendance Roster (SIMULATED)', date: '19 Dec 2026', ref: 'EVD-SIM-102', status: 'APPROVED' },
    ],
    history: [
      { title: 'Activity submitted by FW-SIM-024', time: '19 Dec 2026 · 12:45 IST', note: 'Submitted with 2 evidence attachments.' },
      { title: 'Supervisor review started', time: '19 Dec 2026 · 14:10 IST', note: 'Assigned to programme supervisor.' },
      { title: 'Evidence approved by Supervisor', time: '19 Dec 2026 · 16:05 IST', note: 'Roster and session logs verified against programme schedule.' },
    ],
  },
  {
    id: 'ACT-SIM-002',
    title: 'Meal Distribution',
    programme: 'Mid-Day Nutrition Drive',
    pool: 'FOOD',
    type: 'Distribution',
    worker: 'FW-SIM-018',
    workerName: 'Field Coordinator #18',
    workerRole: 'Nutrition Lead',
    date: '19 Dec 2026',
    time: '12:00 – 13:45 IST',
    opStatus: 'COMPLETED',
    verStatus: 'PENDING_REVIEW',
    desc: 'Fortified hot meal distribution across two primary school centres in Nashik cluster.',
    qtyDone: 140,
    qtyTarget: 140,
    unit: 'Meals Distributed',
    progress: 100,
    evidence: [
      { name: 'kitchen-dispatch-log-002.jpg', type: 'Dispatch Photo (SIMULATED)', date: '19 Dec 2026', ref: 'EVD-SIM-108', status: 'PENDING_REVIEW' },
    ],
    history: [
      { title: 'Activity submitted by FW-SIM-018', time: '19 Dec 2026 · 14:00 IST', note: 'Awaiting supervisor verification.' },
    ],
  },
  {
    id: 'ACT-SIM-003',
    title: 'Maternal Health Awareness Session',
    programme: 'Mobile Maternal Clinics',
    pool: 'HEALTHCARE',
    type: 'Health Camp',
    worker: 'FW-SIM-012',
    workerName: 'Field Coordinator #12',
    workerRole: 'Community Health Worker',
    date: '18 Dec 2026',
    time: '09:30 – 11:30 IST',
    opStatus: 'COMPLETED',
    verStatus: 'CORRECTION_REQUESTED',
    desc: 'Prenatal nutrition and iron-supplement counselling session at Satara mobile clinic stop.',
    qtyDone: 28,
    qtyTarget: 30,
    unit: 'Participants Counselled',
    progress: 93,
    evidence: [
      { name: 'clinic-session-003.jpg', type: 'Camp Photo (SIMULATED)', date: '18 Dec 2026', ref: 'EVD-SIM-095', status: 'CORRECTION_REQUESTED' },
    ],
    history: [
      { title: 'Activity submitted by FW-SIM-012', time: '18 Dec 2026 · 12:15 IST', note: 'Initial submission uploaded.' },
      { title: 'Correction requested by Supervisor', time: '18 Dec 2026 · 17:30 IST', note: 'Please attach a clearer centre stamp on the clinic log sheet.' },
    ],
  },
  {
    id: 'ACT-SIM-004',
    title: 'Attendance Recording',
    programme: 'Rural STEM Bridge Labs',
    pool: 'EDUCATION',
    type: 'Record Keeping',
    worker: 'FW-SIM-024',
    workerName: 'Field Coordinator #24',
    workerRole: 'STEM Facilitator',
    date: '18 Dec 2026',
    time: '15:00 – Ongoing',
    opStatus: 'IN_PROGRESS',
    verStatus: 'NOT_SUBMITTED',
    desc: 'Weekly attendance consolidation and STEM kit inventory check.',
    qtyDone: 18,
    qtyTarget: 30,
    unit: 'Records Logged',
    progress: 60,
    evidence: [],
    history: [
      { title: 'Activity started by FW-SIM-024', time: '18 Dec 2026 · 15:00 IST', note: 'In progress — evidence not yet submitted.' },
    ],
  },
  {
    id: 'ACT-SIM-005',
    title: 'Tree Plantation Monitoring',
    programme: 'Western Ghats Reforestation',
    pool: 'BIO_DIVERSITY',
    type: 'Monitoring',
    worker: 'FW-SIM-031',
    workerName: 'Field Coordinator #31',
    workerRole: 'Ecology Monitor',
    date: '17 Dec 2026',
    time: '07:30 – 11:00 IST',
    opStatus: 'COMPLETED',
    verStatus: 'APPROVED',
    desc: 'Survival-rate audit of native saplings planted along watershed contour trenches.',
    qtyDone: 250,
    qtyTarget: 250,
    unit: 'Saplings Audited',
    progress: 100,
    evidence: [
      { name: 'watershed-plot-005.jpg', type: 'Field Plot Photo (SIMULATED)', date: '17 Dec 2026', ref: 'EVD-SIM-089', status: 'APPROVED' },
    ],
    history: [
      { title: 'Activity submitted by FW-SIM-031', time: '17 Dec 2026 · 11:45 IST', note: 'GPS-tagged plot counts attached.' },
      { title: 'Evidence approved by Supervisor', time: '17 Dec 2026 · 16:20 IST', note: 'All plot counts reconciled.' },
    ],
  },
];

const opBadgeClass = (status) => {
  switch (status) {
    case 'COMPLETED': return 'bg-success-container text-on-success-container';
    case 'IN_PROGRESS': return 'bg-umber-container text-on-umber-container';
    case 'PENDING': return 'bg-warning-container text-on-warning-container';
    default: return 'bg-surface-container text-on-surface-variant';
  }
};

const verBadgeClass = (status) => {
  switch (status) {
    case 'APPROVED': return 'bg-success-container text-on-success-container';
    case 'PENDING_REVIEW': return 'bg-warning-container text-on-warning-container';
    case 'CORRECTION_REQUESTED': return 'bg-primary-container text-on-primary-container';
    case 'REJECTED': return 'bg-error-container text-on-error-container';
    default: return 'bg-surface-container text-on-surface-variant';
  }
};

const PROGRAMMES = [
  { name: 'Rural STEM Bridge Labs', category: 'EDUCATION', total: 42, completed: 30, pending: 6, pct: 71, accent: 'bg-primary rounded-full' },
  { name: 'Mid-Day Nutrition Drive', category: 'FOOD', total: 38, completed: 29, pending: 4, pct: 76, accent: 'bg-primary rounded-full' },
  { name: 'Mobile Maternal Clinics', category: 'HEALTHCARE', total: 26, completed: 17, pending: 5, pct: 65, accent: 'bg-primary rounded-full' },
  { name: 'Western Ghats Reforestation', category: 'BIO_DIVERSITY', total: 22, completed: 10, pending: 3, pct: 45, accent: 'bg-primary rounded-full' },
];

export function AdminActivitiesPage() {
  const [currentViewState, setCurrentViewState] = useState('data');
  const [activeActivityId, setActiveActivityId] = useState(null);
  const [filterSearch, setFilterSearch] = useState('');
  const [filterProgramme, setFilterProgramme] = useState('ALL');
  const [filterPool, setFilterPool] = useState('ALL');
  const [filterWorker, setFilterWorker] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [filterDate, setFilterDate] = useState('ALL');
  const [filterOpStatus, setFilterOpStatus] = useState('ALL');
  const [filterVerStatus, setFilterVerStatus] = useState('ALL');
  const [statusBanner, setStatusBanner] = useState({ open: false, text: '' });

  const filtered = useMemo(() => {
    const search = filterSearch.trim().toLowerCase();
    return ACTIVITIES.filter((a) => {
      if (search && !a.id.toLowerCase().includes(search) && !a.title.toLowerCase().includes(search) && !a.desc.toLowerCase().includes(search)) return false;
      if (filterProgramme !== 'ALL' && a.programme !== filterProgramme) return false;
      if (filterPool !== 'ALL' && a.pool !== filterPool) return false;
      if (filterWorker !== 'ALL' && a.worker !== filterWorker) return false;
      if (filterType !== 'ALL' && a.type !== filterType) return false;
      if (filterOpStatus !== 'ALL' && a.opStatus !== filterOpStatus) return false;
      if (filterVerStatus !== 'ALL' && a.verStatus !== filterVerStatus) return false;
      return true;
    });
  }, [filterSearch, filterProgramme, filterPool, filterWorker, filterType, filterOpStatus, filterVerStatus]);

  const openDetails = useCallback((id) => {
    setActiveActivityId(id);
  }, []);

  const closeDetails = useCallback(() => {
    setActiveActivityId(null);
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilterSearch('');
    setFilterProgramme('ALL');
    setFilterPool('ALL');
    setFilterWorker('ALL');
    setFilterType('ALL');
    setFilterDate('ALL');
    setFilterOpStatus('ALL');
    setFilterVerStatus('ALL');
    setCurrentViewState('data');
  }, []);

  const stats = useMemo(() => {
    const total = ACTIVITIES.length;
    const completed = ACTIVITIES.filter((a) => a.opStatus === 'COMPLETED').length;
    const pending = ACTIVITIES.filter((a) => a.verStatus === 'PENDING_REVIEW').length;
    const approved = ACTIVITIES.filter((a) => a.verStatus === 'APPROVED').length;
    const rejected = ACTIVITIES.filter((a) => a.verStatus === 'REJECTED' || a.verStatus === 'CORRECTION_REQUESTED').length;
    return { total, completed, pending, approved, rejected };
  }, []);

  const bannerText = statusBanner.text;

  const activity = ACTIVITIES.find((a) => a.id === activeActivityId);

  return (
    <PageLayout
      navigationItems={[
        { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
        { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
        { path: '/admin-users', label: 'Users', icon: 'group' },
        { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
        { path: '/admin-activities', label: 'Activities', icon: 'fact_check' },
        { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
        { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
        { path: '/finance-dashboard', label: 'Fund Management', icon: 'account_balance_wallet' },
        { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
        { path: '/admin-documents', label: 'Compliance', icon: 'verified_user' },
        { path: '/admin-documents', label: 'Documents', icon: 'description' },
        { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
        { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
        { path: '/admin-analytics', label: 'Analytics', icon: 'analytics' },
        { path: '/admin-settings', label: 'Settings', icon: 'settings' },
      ]}
      activeRoute="/admin-activities"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={[
        { label: 'NGO Admin', href: '/admin-dashboard' },
        { label: 'Activities' },
      ]}
      user={{ name: 'Priya Nair', role: 'NGO Administrator', initials: 'PN' }}
    >
      {/* Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-umber">Activity Management</h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
              SIMULATED DATA
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Monitor field activities, track programme progress and review submitted activity records across your organisation.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-lg transition-colors cursor-pointer"
            onClick={() => setStatusBanner({ open: true, text: 'Simulated activity records prepared for export.' })}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">download</span>
            <span>Export Activities</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg shadow-sm transition-colors cursor-pointer"
            onClick={() => setStatusBanner({ open: true, text: 'Create Activity modal opened (simulated).' })}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
            <span>Create Activity</span>
          </button>
        </div>
      </section>

      {/* Status Notification Banner */}
      <div
        className={`bg-success-container border border-success/30 text-on-success-container rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm ${
          statusBanner.open ? '' : 'hidden'
        }`}
      >
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">check_circle</span>
          <p className="font-label text-label-md">{bannerText}</p>
        </div>
        <button type="button" className="font-label text-label-md underline self-start sm:self-auto cursor-pointer" onClick={() => setStatusBanner({ open: false, text: '' })}>
          Dismiss
        </button>
      </div>

      {/* 5 Summary Cards */}
      <StaggeredList className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md" stagger={70}>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Total Activities</span>
            <div className="w-8 h-8 rounded bg-umber-container text-on-umber-container flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">assignment</span>
            </div>
          </div>
          <div>
            <p className="font-headline text-headline-md text-umber tabular-nums">{stats.total}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              All recorded activities. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
            </p>
          </div>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Completed Activities</span>
            <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">task_alt</span>
            </div>
          </div>
          <div>
            <p className="font-headline text-headline-md text-umber tabular-nums">{stats.completed}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Operationally completed. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
            </p>
          </div>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Pending Verification</span>
            <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">pending_actions</span>
            </div>
          </div>
          <div>
            <p className="font-headline text-headline-md text-umber tabular-nums">{stats.pending}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Awaiting supervisor review. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
            </p>
          </div>
        </article>
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Approved Activities</span>
            <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </div>
          </div>
          <div>
            <p className="font-headline text-headline-md text-umber tabular-nums">{stats.approved}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Evidence approved. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
            </p>
          </div>
        </article>
        <article className="col-span-2 md:col-span-1 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Rejected / Correction</span>
            <div className="w-8 h-8 rounded bg-error-container text-on-error-container flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">warning</span>
            </div>
          </div>
          <div>
            <p className="font-headline text-headline-md text-umber tabular-nums">{stats.rejected}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Requires attention. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span>
            </p>
          </div>
        </article>
      </StaggeredList>

      {/* Activity Filters & Search Toolbar */}
      <section aria-label="Filter activities" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
              <input
                id="filter-search"
                type="search"
                placeholder="Search by Activity ID or description..."
                aria-label="Search by Activity ID or description"
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-surface text-body-sm text-umber placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              type="button"
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline-variant bg-surface-container-low text-umber font-label text-label-md cursor-pointer shrink-0"
              onClick={() => {
                const fc = document.getElementById('filter-controls');
                fc.classList.toggle('hidden');
                fc.classList.toggle('grid');
              }}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
              <span>Filters</span>
            </button>
          </div>
          <button
            type="button"
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-surface-container-low font-label text-label-md transition-colors cursor-pointer"
            onClick={clearAllFilters}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">filter_alt_off</span>
            <span>Clear All Filters</span>
          </button>
        </div>
        <div id="filter-controls" className="hidden lg:grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-programme" className="font-label text-label-sm text-on-surface-variant">Programme</label>
            <select id="filter-programme" value={filterProgramme} onChange={(e) => setFilterProgramme(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Programmes</option>
              <option value="Rural STEM Bridge Labs">Rural STEM Bridge Labs</option>
              <option value="Mid-Day Nutrition Drive">Mid-Day Nutrition Drive</option>
              <option value="Mobile Maternal Clinics">Mobile Maternal Clinics</option>
              <option value="Western Ghats Reforestation">Western Ghats Reforestation</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-pool" className="font-label text-label-sm text-on-surface-variant">Fund Pool</label>
            <select id="filter-pool" value={filterPool} onChange={(e) => setFilterPool(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Pools</option>
              <option value="EDUCATION">EDUCATION</option>
              <option value="FOOD">FOOD</option>
              <option value="HEALTHCARE">HEALTHCARE</option>
              <option value="BIO_DIVERSITY">BIO_DIVERSITY</option>
              <option value="OPERATIONS">OPERATIONS</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-worker" className="font-label text-label-sm text-on-surface-variant">Assigned Worker</label>
            <select id="filter-worker" value={filterWorker} onChange={(e) => setFilterWorker(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Workers</option>
              <option value="FW-SIM-024">FW-SIM-024</option>
              <option value="FW-SIM-018">FW-SIM-018</option>
              <option value="FW-SIM-012">FW-SIM-012</option>
              <option value="FW-SIM-031">FW-SIM-031</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-type" className="font-label text-label-sm text-on-surface-variant">Activity Type</label>
            <select id="filter-type" value={filterType} onChange={(e) => setFilterType(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Types</option>
              <option value="Training & Session">Training & Session</option>
              <option value="Distribution">Distribution</option>
              <option value="Health Camp">Health Camp</option>
              <option value="Monitoring">Monitoring</option>
              <option value="Record Keeping">Record Keeping</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-date" className="font-label text-label-sm text-on-surface-variant">Submission Date</label>
            <select id="filter-date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Dates</option>
              <option value="7D">Last 7 Days</option>
              <option value="30D">Last 30 Days</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-op-status" className="font-label text-label-sm text-on-surface-variant">Operational Status</label>
            <select id="filter-op-status" value={filterOpStatus} onChange={(e) => setFilterOpStatus(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Operational</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="PENDING">PENDING</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-ver-status" className="font-label text-label-sm text-on-surface-variant">Verification Status</label>
            <select id="filter-ver-status" value={filterVerStatus} onChange={(e) => setFilterVerStatus(e.target.value)} className="w-full rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option value="ALL">All Verification</option>
              <option value="APPROVED">APPROVED</option>
              <option value="PENDING_REVIEW">PENDING_REVIEW</option>
              <option value="CORRECTION_REQUESTED">CORRECTION_REQUESTED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="NOT_SUBMITTED">NOT_SUBMITTED</option>
            </select>
          </div>
        </div>
      </section>

      {/* All Activities Table Section */}
      <section aria-label="All Organisation Activities" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col">
        <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-title text-title-lg text-umber">All Organisation Activities</h2>
            <p className="font-body text-body-sm text-on-surface-variant">View activity submissions and verification progress across all programmes.</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded border border-outline-variant">
            <button type="button" data-view-state="data" className={`state-pill px-2.5 py-1 rounded bg-surface-container-lowest text-umber shadow-sm font-label text-label-sm cursor-pointer ${currentViewState === 'data' ? 'shadow-sm' : ''}`} onClick={() => setCurrentViewState('data')}>
              Records ({filtered.length})
            </button>
            <button type="button" data-view-state="empty" className={`state-pill px-2.5 py-1 rounded text-on-surface-variant hover:text-umber font-label text-label-sm cursor-pointer`} onClick={() => setCurrentViewState('empty')}>
              Empty
            </button>
            <button type="button" data-view-state="loading" className={`state-pill px-2.5 py-1 rounded text-on-surface-variant hover:text-umber font-label text-label-sm cursor-pointer`} onClick={() => setCurrentViewState('loading')}>
              Loading
            </button>
            <button type="button" data-view-state="error" className={`state-pill px-2.5 py-1 rounded text-on-surface-variant hover:text-umber font-label text-label-sm cursor-pointer`} onClick={() => setCurrentViewState('error')}>
              Error
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div id="table-container" className={`overflow-x-auto ${currentViewState === 'loading' || currentViewState === 'error' || currentViewState === 'empty' || filtered.length === 0 ? 'hidden' : 'md:block'}`}>
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activity ID</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activity</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Programme</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assigned Worker</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activity Date</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Operational Status</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verification Status</th>
                <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody id="activities-tbody" className="divide-y divide-outline-variant">
              {filtered.map((a, i) => (
                <tr key={a.id} className="hover:bg-surface-container-low/60 transition-colors cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 50}ms` }} data-activity-id={a.id} onClick={() => openDetails(a.id)}>
                  <td className="px-3 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{a.id}</td>
                  <td className="px-3 py-3 font-body text-body-sm text-umber font-medium">{a.title}</td>
                  <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant">{a.programme}</td>
                  <td className="px-3 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{a.worker}</td>
                  <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant whitespace-nowrap">{a.date}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${opBadgeClass(a.opStatus)}`}>{a.opStatus}</span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${verBadgeClass(a.verStatus)}`}>{a.verStatus}</span>
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <button type="button" className="font-label text-label-md text-primary hover:underline" onClick={(e) => { e.stopPropagation(); openDetails(a.id); }}>
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div id="mobile-cards-container" className={`md:hidden divide-y divide-outline-variant ${currentViewState === 'loading' || currentViewState === 'error' || currentViewState === 'empty' || filtered.length === 0 ? 'hidden' : ''}`}>
          {filtered.map((a, i) => (
            <article key={a.id} className="p-gutter-md flex flex-col gap-2 cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 60}ms` }} data-activity-id={a.id} onClick={() => openDetails(a.id)}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-umber">{a.id}</span>
                <span className="font-body text-body-sm text-on-surface-variant">{a.date}</span>
              </div>
              <p className="font-title text-title-md text-umber">{a.title}</p>
              <p className="font-body text-body-sm text-on-surface-variant">{a.programme} · <span className="font-mono text-mono-sm text-umber">{a.worker}</span></p>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${opBadgeClass(a.opStatus)}`}>{a.opStatus}</span>
                <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${verBadgeClass(a.verStatus)}`}>{a.verStatus}</span>
              </div>
              <div className="pt-1 text-right">
                <button type="button" className="font-label text-label-md text-primary" onClick={(e) => { e.stopPropagation(); openDetails(a.id); }}>
                  View Details →
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination Footer */}
        <div id="pagination-bar" className={`px-gutter-md md:px-gutter-lg py-3 border-t border-outline-variant bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm ${currentViewState === 'loading' || currentViewState === 'error' || currentViewState === 'empty' || filtered.length === 0 ? 'hidden' : ''}`}>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant">Rows per page:</span>
            <select aria-label="Rows per page" className="rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary">
              <option>10</option>
              <option>25</option>
              <option>50</option>
            </select>
            <span className="font-body text-body-sm text-on-surface-variant tabular-nums">Showing 1–{filtered.length} of {filtered.length} (SIMULATED)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" disabled className="px-3 py-1 rounded border border-outline-variant bg-surface-container-lowest text-outline font-label text-label-sm cursor-not-allowed">Previous</button>
            <span className="px-2.5 py-1 rounded bg-primary text-on-primary font-mono text-mono-sm">1</span>
            <button type="button" disabled className="px-3 py-1 rounded border border-outline-variant bg-surface-container-lowest text-outline font-label text-label-sm cursor-not-allowed">Next</button>
          </div>
        </div>

        {/* Empty State */}
        <div id="empty-state" className={`p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm ${currentViewState === 'empty' || filtered.length === 0 ? '' : 'hidden'}`}>
          <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center" aria-hidden="true">
            <span className="material-symbols-outlined text-[24px]">fact_check</span>
          </div>
          <h3 className="font-title text-title-md text-umber">No activities match your current view</h3>
          <p className="font-body text-body-sm text-on-surface-variant max-w-md">
            No field activities were found for the selected programme or search filters. Clear filters or create a new activity record for your organisation.
          </p>
          <button id="empty-clear-btn" type="button" className="mt-2 inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-md cursor-pointer" onClick={clearAllFilters}>
            <span>Reset Filters</span>
          </button>
        </div>

        {/* Loading State */}
        <div id="loading-state" className={`p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm ${currentViewState === 'loading' ? '' : 'hidden'}`}>
          <span className="material-symbols-outlined text-[28px] text-primary animate-spin" aria-hidden="true">progress_activity</span>
          <p className="font-title text-title-md text-umber">Loading activity records...</p>
          <p className="font-body text-body-sm text-on-surface-variant">Synchronising operational submissions and supervisor verification statuses.</p>
        </div>

        {/* Error State */}
        <div id="error-state" className={`p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm ${currentViewState === 'error' ? '' : 'hidden'}`}>
          <div className="w-12 h-12 rounded-full bg-error-container text-on-error-container flex items-center justify-center" aria-hidden="true">
            <span className="material-symbols-outlined text-[24px]">cloud_off</span>
          </div>
          <h3 className="font-title text-title-md text-umber">Backend connection error</h3>
          <p className="font-body text-body-sm text-on-surface-variant max-w-md">
            Unable to retrieve organisation activity records right now. Existing submissions remain preserved. Please retry.
          </p>
          <button id="retry-load-btn" type="button" className="mt-2 inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-md cursor-pointer" onClick={() => setCurrentViewState('data')}>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
            <span>Retry Connection</span>
          </button>
        </div>
      </section>

      {/* Two-Column Analytics & Programme Summary Layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Activity Verification Overview */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-umber">Activity Verification Overview</h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
              Activity verification statistics only — not financial performance or verified social impact.
            </p>
          </div>

          {/* Doughnut Chart + Legend */}
          <div className="flex flex-col sm:flex-row items-center gap-gutter-md p-3.5 rounded bg-surface border border-outline-variant">
            <svg viewBox="0 0 120 120" className="w-28 h-28 shrink-0" role="img" aria-label="Verification status distribution chart">
              <circle cx="60" cy="60" r="44" fill="none" stroke="#EAE1D5" strokeWidth="16"></circle>
              <circle cx="60" cy="60" r="44" fill="none" stroke="#115E3B" strokeWidth="16" strokeDasharray="207 276.46" strokeDashoffset="0" transform="rotate(-90 60 60)"></circle>
              <circle cx="60" cy="60" r="44" fill="none" stroke="#9A6700" strokeWidth="16" strokeDasharray="51.8 276.46" strokeDashoffset="-207" transform="rotate(-90 60 60)"></circle>
              <circle cx="60" cy="60" r="44" fill="none" stroke="#B84A27" strokeWidth="16" strokeDasharray="17.6 276.46" strokeDashoffset="-258.8" transform="rotate(-90 60 60)"></circle>
              <text x="60" y="57" textAnchor="middle" className="fill-umber font-headline text-[18px] font-bold">96</text>
              <text x="60" y="72" textAnchor="middle" className="fill-on-surface-variant font-label text-[10px]">SUBMITTED</text>
            </svg>
            <div className="flex-1 w-full grid grid-cols-2 gap-2">
              <div className="p-2 rounded bg-success-container">
                <p className="font-label text-label-sm text-on-success-container">Approved</p>
                <p className="font-mono text-title-md text-on-success-container tabular-nums">72</p>
              </div>
              <div className="p-2 rounded bg-warning-container">
                <p className="font-label text-label-sm text-on-warning-container">Pending Review</p>
                <p className="font-mono text-title-md text-on-warning-container tabular-nums">18</p>
              </div>
              <div className="p-2 rounded bg-primary-container">
                <p className="font-label text-label-sm text-on-primary-container">Correction Req.</p>
                <p className="font-mono text-title-md text-on-primary-container tabular-nums">04</p>
              </div>
              <div className="p-2 rounded bg-error-container">
                <p className="font-label text-label-sm text-on-error-container">Rejected</p>
                <p className="font-mono text-title-md text-on-error-container tabular-nums">02</p>
              </div>
            </div>
          </div>

          {/* Compact Bar Chart: Activities Submitted by Programme */}
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activities Submitted by Programme (SIMULATED)</p>
            <div className="flex flex-col gap-2">
              {PROGRAMMES.map((prog, i) => (
                <div key={prog.name} className="flex items-center gap-2 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <span className="w-36 font-body text-body-sm text-umber truncate">{prog.name}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-container-low overflow-hidden">
                    <div className={`h-full ${prog.accent}`} style={{ width: `${prog.pct}%` }}></div>
                  </div>
                  <span className="w-7 text-right font-mono text-mono-sm text-umber tabular-nums">{prog.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Programme-Wise Activity Summary */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-umber">Programme-Wise Activity Summary</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                Operational completion and pending supervisor reviews across active programmes. These statistics are illustrative only.
              </p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm self-start">SIMULATED</span>
          </div>

          <StaggeredList className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm" stagger={70}>
            {PROGRAMMES.map((prog) => (
              <article key={prog.name} className="p-3.5 rounded border border-outline-variant bg-surface flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-title text-title-md text-umber">{prog.name}</h3>
                  <span className={`px-2 py-0.5 rounded font-mono text-mono-sm ${prog.category === 'EDUCATION' ? 'bg-primary-container text-on-primary-container' : prog.category === 'FOOD' ? 'bg-warning-container text-on-warning-container' : prog.category === 'HEALTHCARE' ? 'bg-success-container text-on-success-container' : 'bg-umber-container text-on-umber-container'}`}>{prog.category}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center py-1.5 rounded bg-surface-container-lowest border border-outline-variant">
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Total</p>
                    <p className="font-mono text-title-md text-umber tabular-nums">{prog.total}</p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Completed</p>
                    <p className="font-mono text-title-md text-success tabular-nums">{prog.completed}</p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Pending</p>
                    <p className="font-mono text-title-md text-warning tabular-nums">{prog.pending}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-surface-container-low overflow-hidden">
                    <div className={`h-full ${prog.accent}`} style={{ width: `${prog.pct}%` }}></div>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{prog.pct}%</span>
                </div>
              </article>
            ))}
          </StaggeredList>
        </div>
      </section>
    </PageLayout>
  );
}

export default AdminActivitiesPage;

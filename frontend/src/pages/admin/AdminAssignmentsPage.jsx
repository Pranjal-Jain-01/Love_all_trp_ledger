import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, Skeleton } from '../../components/animations';

// Admin Employee Assignments Page
// NGO Administrator - Matches the "Staff & Task Assignment" design
// Main column mirrors the HTML layout; sidebar kept via PageLayout.

export function AdminAssignmentsPage() {
  const [searchParams] = useSearchParams();

  // Navigation items for Admin sidebar (15 items — navbar visible on this page)
  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/admin-activities', label: 'Activities', icon: 'fact_check' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind', badge: '28' },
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

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Assignments' },
  ];

  // Programme reference data (mirrors HTML design)
  const programmes = {
    'PRG-SIM-001': { name: 'Rural STEM Bridge Labs', cat: 'EDUCATION', dates: '01 Oct 2026 – 31 Mar 2027', manager: 'Meera Joshi', workers: '08 Active' },
    'PRG-SIM-002': { name: 'Mid-Day Nutrition Drive', cat: 'FOOD', dates: '15 Sep 2026 – 30 Jun 2027', manager: 'Vikram Kulkarni', workers: '11 Active' },
    'PRG-SIM-003': { name: 'Mobile Maternal Clinics', cat: 'HEALTHCARE', dates: '01 Nov 2026 – 31 Oct 2027', manager: 'Dr. Kavita Rao', workers: '06 Active' },
    'PRG-SIM-004': { name: 'Western Ghats Reforestation', cat: 'BIO_DIVERSITY', dates: '01 Jul 2026 – 31 Dec 2027', manager: 'Suresh Menon', workers: '09 Active' }
  };

  // Initial worker state (mirrors HTML design) — used for resets
  const initialWorkers = [
    { id: 'FW-SIM-024', initials: 'RS', name: 'Rahul Sharma', role: 'Field Coordinator', progs: 2, assignments: 2, selected: true, ownership: 'Primary', resp: 'Lead workshop delivery & log attendance' },
    { id: 'FW-SIM-018', initials: 'AR', name: 'Ananya Rao', role: 'Field Worker', progs: 2, assignments: 3, selected: false, ownership: 'Assisting', resp: 'Coordinate student kits & venue setup' },
    { id: 'FW-SIM-012', initials: 'KK', name: 'Kiran Kumar', role: 'Field Worker', progs: 1, assignments: 1, selected: false, ownership: 'Assisting', resp: 'Collect field feedback forms' },
    { id: 'FW-SIM-031', initials: 'SP', name: 'Sneha Patel', role: 'Programme Assistant', progs: 3, assignments: 2, selected: true, ownership: 'Assisting', resp: 'Verify roster & upload session photos' },
  ];

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Drawer state (assignment details)
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [activeAsnId, setActiveAsnId] = useState(null);

  // Banner state
  const [bannerOpen, setBannerOpen] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [bannerVariant, setBannerVariant] = useState('success');

  // ---- Create Assignment form state ----
  const [selectedProgramme, setSelectedProgramme] = useState(
    () => {
      const qp = searchParams.get('programme');
      return qp && programmes[qp] ? qp : 'PRG-SIM-001';
    }
  );
  const programmeInfo = programmes[selectedProgramme];

  const defaultForm = {
    title: 'Conduct STEM Learning Session',
    desc: 'Deliver Grade 8 solar circuit workshop and log student attendance roster at Wardha Learning Centre.',
    type: 'Training & Session',
    location: 'Wardha Learning Centre · Cluster B',
    startDate: '2026-12-21',
    dueDate: '2026-12-24',
    priority: 'Medium',
    deliverable: 'Signed attendance roster & workshop log',
    qty: '35',
    unit: 'Students',
  };
  const [form, setForm] = useState(defaultForm);

  // Worker data (mirrors HTML design)
  const [workers, setWorkers] = useState(initialWorkers);
  const [workerSearch, setWorkerSearch] = useState('');
  const [workerRoleFilter, setWorkerRoleFilter] = useState('ALL');
  const [workerLoadFilter, setWorkerLoadFilter] = useState('ALL');

  const filteredWorkers = workers.filter((w) => {
    const q = workerSearch.trim().toLowerCase();
    if (q && !w.name.toLowerCase().includes(q) && !w.id.toLowerCase().includes(q)) return false;
    if (workerRoleFilter !== 'ALL' && w.role !== workerRoleFilter) return false;
    if (workerLoadFilter === 'LOW' && w.assignments > 1) return false;
    if (workerLoadFilter === 'MOD' && w.assignments < 2) return false;
    return true;
  });

  const selectedWorkers = workers.filter((w) => w.selected);

  const toggleWorker = (id) => {
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, selected: !w.selected } : w)));
  };

  const setWorkerOwnership = (id, value) => {
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, ownership: value } : w)));
  };

  const setWorkerResp = (id, value) => {
    setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, resp: value } : w)));
  };

  const updateProgrammeCard = () => {
    const p = programmes[selectedProgramme];
    if (!p) return;
    setForm((prev) => ({ ...prev }));
  };

  const submitAssignment = () => {
    const title = form.title.trim();
    const start = form.startDate;
    const due = form.dueDate;
    if (!title) {
      document.getElementById('form-error-msg').textContent = 'Please enter a Task Title.';
      document.getElementById('form-error-box').hidden = false;
      return;
    }
    if (!start || !due || due < start) {
      document.getElementById('form-error-msg').textContent = 'Invalid due date: Due Date must be on or after the Start Date.';
      document.getElementById('form-error-box').hidden = false;
      return;
    }
    if (selectedWorkers.length === 0) {
      document.getElementById('form-error-msg').textContent = 'No workers selected: please select at least one employee or field worker.';
      document.getElementById('form-error-box').hidden = false;
      return;
    }
    document.getElementById('form-error-box').hidden = true;
    const newId = 'ASN-SIM-00' + (assignments.length + 1);
    const newAssignment = {
      id: newId,
      programme: programmeInfo.name,
      programmeCode: selectedProgramme,
      category: programmeInfo.cat,
      worker: selectedWorkers.map((w) => w.name).join(', '),
      workerId: selectedWorkers[0].id,
      role: selectedWorkers[0].role,
      department: 'Field Operations',
      startDate: start,
      endDate: due,
      status: 'PENDING_ACCEPTANCE',
      location: form.location,
      hoursLogged: 0,
      tasksCompleted: 0,
      desc: form.desc,
      acceptance: 'Awaiting Worker Response',
      submissions: '0 Records',
      evStatus: 'Not Submitted',
    };
    setAssignments((prev) => [newAssignment, ...prev]);
    setBannerText(`Assignment ${newId} created and dispatched to ${selectedWorkers.map((w) => w.name).join(', ')}.`);
    setBannerVariant('success');
    setBannerOpen(true);
    setForm(defaultForm);
    setWorkers((prev) => prev.map((w) => ({ ...w, selected: false })));
  };

  const saveDraft = () => {
    setBannerText('Assignment draft saved locally for review.');
    setBannerVariant('success');
    setBannerOpen(true);
  };

  // Mock data for assignments (mirrors HTML design)
  const mockAssignments = [
    {
      id: 'ASN-SIM-001',
      programme: 'Rural STEM Bridge Labs',
      programmeCode: 'PRG-EDU-02',
      category: 'EDUCATION',
      worker: 'Rahul Sharma',
      workerId: 'FW-SIM-024',
      role: 'Field Coordinator',
      department: 'Field Operations',
      startDate: '2026-04-01',
      endDate: '2027-03-31',
      status: 'ACTIVE',
      location: 'Satara District, Maharashtra',
      hoursLogged: 342,
      tasksCompleted: 28,
      desc: 'Deliver Grade 8 solar circuit workshop and log student attendance roster at Wardha Learning Centre.',
      acceptance: 'Accepted',
      submissions: '1 Record',
      evStatus: 'Pending Supervisor Review',
    },
    {
      id: 'ASN-SIM-002',
      programme: 'Mid-Day Nutrition Drive',
      programmeCode: 'PRG-FOD-01',
      category: 'FOOD',
      worker: 'Ananya Rao',
      workerId: 'FW-SIM-018',
      role: 'Field Worker',
      department: 'Operations',
      startDate: '2026-06-15',
      endDate: '2027-06-14',
      status: 'PENDING_ACCEPTANCE',
      location: 'Pune District, Maharashtra',
      hoursLogged: 518,
      tasksCompleted: 45,
      desc: 'Log fortified meal distribution counts across Nashik primary centres.',
      acceptance: 'Awaiting Worker Response',
      submissions: '0 Records',
      evStatus: 'Not Submitted',
    },
    {
      id: 'ASN-SIM-003',
      programme: 'Western Ghats Reforestation',
      programmeCode: 'PRG-BIO-04',
      category: 'BIO_DIVERSITY',
      worker: 'Vikram Patil',
      workerId: 'FW-SIM-019',
      role: 'Field Worker',
      department: 'Field Operations',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: 'PENDING_ACCEPTANCE',
      location: 'Kolhapur District, Maharashtra',
      hoursLogged: 0,
      tasksCompleted: 0,
      desc: 'Audit sapling survival rates along contour trenches.',
      acceptance: 'Accepted',
      submissions: '1 Record',
      evStatus: 'Pending Supervisor Review',
    },
    {
      id: 'ASN-SIM-004',
      programme: 'Core Compliance & Field Ops',
      programmeCode: 'PRG-OPS-05',
      category: 'OPERATIONS',
      worker: 'Priya Nair',
      workerId: 'EMP-042-001',
      role: 'NGO Administrator',
      department: 'Administration',
      startDate: '2025-04-01',
      endDate: '2026-03-31',
      status: 'COMPLETED',
      location: 'All Districts',
      hoursLogged: 1240,
      tasksCompleted: 156,
      desc: 'Consolidate prenatal clinic attendance sheet for Satara cluster.',
      acceptance: 'Accepted',
      submissions: '1 Record',
      evStatus: 'Approved by Supervisor',
    },
    {
      id: 'ASN-SIM-005',
      programme: 'Rural STEM Bridge Labs',
      programmeCode: 'PRG-EDU-02',
      category: 'EDUCATION',
      worker: 'Anita Desai',
      workerId: 'EMP-042-003',
      role: 'Finance Officer',
      department: 'Finance',
      startDate: '2026-05-01',
      endDate: '2027-04-30',
      status: 'ACTIVE',
      location: 'Satara District, Maharashtra',
      hoursLogged: 267,
      tasksCompleted: 19,
      desc: 'Verify roster & upload session photos for Wardha Learning Centre.',
      acceptance: 'Accepted',
      submissions: '1 Record',
      evStatus: 'Approved by Supervisor',
    },
    {
      id: 'ASN-SIM-006',
      programme: 'Mid-Day Nutrition Drive',
      programmeCode: 'PRG-FOD-01',
      category: 'FOOD',
      worker: 'Rajesh Kumar',
      workerId: 'EMP-042-002',
      role: 'Field Coordinator',
      department: 'Field Operations',
      startDate: '2026-07-01',
      endDate: '2027-06-30',
      status: 'PENDING_ACCEPTANCE',
      location: 'Pune District, Maharashtra',
      hoursLogged: 0,
      tasksCompleted: 0,
      desc: 'Coordinate student kits & venue setup at Nashik primary centres.',
      acceptance: 'Awaiting Worker Response',
      submissions: '0 Records',
      evStatus: 'Not Submitted',
    },
  ];

  useEffect(() => {
    const qp = searchParams.get('programme');
    if (qp && programmes[qp] && qp !== selectedProgramme) {
      setSelectedProgramme(qp);
    }
    setTimeout(() => {
      setAssignments(mockAssignments);
      setAssignmentsLoading(false);
      if (qp && programmes[qp]) {
        setBannerText(`Assigning field workers to ${programmes[qp].name}.`);
        setBannerVariant('success');
        setBannerOpen(true);
      }
    }, 500);
  }, []);

  const getStatusConfig = (status) => {
    const configs = {
      ACTIVE: { bg: 'bg-success-container', text: 'text-on-success-container', label: 'ACTIVE', icon: 'check_circle' },
      PENDING_ACCEPTANCE: { bg: 'bg-warning-container', text: 'text-on-warning-container', label: 'PENDING_ACCEPTANCE', icon: 'schedule' },
      COMPLETED: { bg: 'bg-surface-container', text: 'text-on-surface-variant', label: 'COMPLETED', icon: 'task_alt' },
      OVERDUE: { bg: 'bg-error-container', text: 'text-on-error-container', label: 'OVERDUE', icon: 'error' },
      CANCELLED: { bg: 'bg-surface-container', text: 'text-on-surface-variant', label: 'CANCELLED', icon: 'cancel' },
    };
    return configs[status] || configs.ACTIVE;
  };

  const getCategoryConfig = (category) => {
    const configs = {
      EDUCATION: { bg: 'bg-primary-container/30', text: 'text-primary', icon: 'school' },
      FOOD: { bg: 'bg-success-container/30', text: 'text-success', icon: 'restaurant' },
      HEALTHCARE: { bg: 'bg-error-container/30', text: 'text-error', icon: 'local_hospital' },
      BIO_DIVERSITY: { bg: 'bg-secondary-container/30', text: 'text-secondary', icon: 'park' },
      OPERATIONS: { bg: 'bg-secondary-container/30', text: 'text-secondary', icon: 'settings' },
    };
    return configs[category] || { bg: 'bg-surface-container', text: 'text-on-surface-variant', icon: 'folder' };
  };

  const filteredAssignments = assignments.filter((assignment) => {
    if (activeFilter !== 'all' && assignment.status !== activeFilter.toUpperCase()) return false;
    if (categoryFilter && assignment.category !== categoryFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        assignment.id.toLowerCase().includes(query) ||
        assignment.programme.toLowerCase().includes(query) ||
        assignment.task.toLowerCase().includes(query) ||
        assignment.worker.toLowerCase().includes(query) ||
        assignment.programmeCode.toLowerCase().includes(query) ||
        assignment.workerId.toLowerCase().includes(query) ||
        assignment.location.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const openDetailsDrawer = (id) => {
    setActiveAsnId(id);
    setDetailsDrawerOpen(true);
  };

  const closeDetailsDrawer = () => {
    setDetailsDrawerOpen(false);
    setActiveAsnId(null);
  };

  const handleViewAssignment = (id) => {
    openDetailsDrawer(id);
  };

  if (assignmentsLoading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/admin-assignments"
        breadcrumbs={breadcrumbs}
        pageTitle="Staff & Task Assignment"
        pageDescription="Assign field workers and employees to programmes and activities, define responsibilities and track task ownership."
      >
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">Staff & Task Assignment</h1>
              <p className="font-body text-body-md text-on-surface-variant">Assign field workers and employees to programmes and activities, define responsibilities and track task ownership.</p>
            </div>
          </div>
          <div className="flex flex-col gap-gutter-md" role="status" aria-live="polite">
            <div className="p-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col items-center justify-center min-h-[200px]">
              <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
              <p className="font-body text-body-md text-on-surface-variant">Loading assignments...</p>
            </div>
          </div>
        </main>
      </PageLayout>
    );
  }

  const activeAsn = activeAsnId ? assignments.find((a) => a.id === activeAsnId) : null;

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-assignments"
      breadcrumbs={breadcrumbs}
      pageTitle="Staff & Task Assignment"
      pageDescription="Assign field workers and employees to programmes and activities, define responsibilities and track task ownership."
      headerActions={
        <button
          type="button"
          id="new-assignment-btn"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg shadow-sm transition-colors cursor-pointer self-start"
          onClick={() => {
            setBannerText('New assignment created and dispatched to selected workers.');
            setBannerVariant('success');
            setBannerOpen(true);
          }}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
          <span>New Assignment</span>
        </button>
      }
    >
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Page Header */}
        <section className="flex flex-col lg:flex-row lg:items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-umber">Staff & Task Assignment</h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                SIMULATED DATA
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Assign field workers and employees to programmes and activities, define responsibilities and track task ownership.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              id="view-history-btn"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-lg transition-colors cursor-pointer"
              onClick={() => setBannerOpen(false)}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">history</span>
              <span>View Assignment History</span>
            </button>
            <button
              type="button"
              id="new-assignment-btn-top"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg shadow-sm transition-colors cursor-pointer"
              onClick={() => {
                setBannerText('New assignment created and dispatched to selected workers.');
                setBannerVariant('success');
                setBannerOpen(true);
              }}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
              <span>New Assignment</span>
            </button>
          </div>
        </section>

        {/* 4 Summary Cards */}
        <StaggeredList stagger={70} className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md" aria-label="Assignment summary metrics">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Total Assignments</span>
              <div className="w-8 h-8 rounded bg-umber-container text-on-umber-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">assignment</span>
              </div>
            </div>
            <div>
              <p className="font-headline text-headline-md text-umber tabular-nums">{assignments.length}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Across all programmes. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
            </div>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Active Assignments</span>
              <div className="w-8 h-8 rounded bg-success-container text-on-success-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">people</span>
              </div>
            </div>
            <div>
              <p className="font-headline text-headline-md text-umber tabular-nums">{assignments.filter((a) => a.status === 'ACTIVE').length}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Currently assigned workers. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
            </div>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Pending Acceptance</span>
              <div className="w-8 h-8 rounded bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">pending_actions</span>
              </div>
            </div>
            <div>
              <p className="font-headline text-headline-md text-umber tabular-nums">{assignments.filter((a) => a.status === 'PENDING_ACCEPTANCE').length}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Awaiting worker response. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
            </div>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm flex flex-col justify-between gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Tasks Due Soon</span>
              <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">event_upcoming</span>
              </div>
            </div>
            <div>
              <p className="font-headline text-headline-md text-umber tabular-nums">{assignments.filter((a) => a.status === 'ACTIVE' || a.status === 'PENDING_ACCEPTANCE').length}</p>
              <p className="font-body text-body-sm text-on-surface-variant">Requires attention. <span className="font-mono text-mono-sm text-outline">(SIMULATED)</span></p>
            </div>
          </article>
        </StaggeredList>

        {/* Compact Assignment Workflow Visualisation */}
        <section aria-label="Assignment workflow" className="bg-surface-container-lowest border border-outline-variant rounded-md px-gutter-md py-3 shadow-sm flex flex-col gap-2 animate-slide-up" style={{ animationDelay: '50ms' }}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assignment &amp; Verification Workflow</span>
            <span className="font-body text-body-sm text-on-surface-variant">Assignment status and supervisor verification remain separate stages</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-label-sm font-label">
            <span className="px-2.5 py-1 rounded bg-primary text-on-primary">1. Programme Selected</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container">2. Task Created</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container">3. Worker Assigned</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-surface-container-low text-umber">4. Worker Accepts</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-surface-container-low text-umber">5. Work Submitted</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-surface-container-low text-umber">6. Supervisor Reviews</span>
            <span className="material-symbols-outlined text-[16px] text-outline" aria-hidden="true">arrow_forward</span>
            <span className="px-2.5 py-1 rounded bg-success-container text-on-success-container">7. Task Completed</span>
          </div>
        </section>

        {/* Success / Error Notification Banner */}
        {bannerOpen && (
          <div
            id="assignment-banner"
            className={`bg-${bannerVariant}-container border border-${bannerVariant}/30 text-on-${bannerVariant}-container rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm`}
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                {bannerVariant === 'error' ? 'error' : 'check_circle'}
              </span>
              <p id="assignment-banner-text" className="font-label text-label-md">
                {bannerText}
              </p>
            </div>
            <button
              id="dismiss-banner-btn"
              type="button"
              className="font-label text-label-md underline self-start sm:self-auto cursor-pointer"
              onClick={() => setBannerOpen(false)}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Main Section: Create New Assignment (2-Column Desktop) */}
        <section id="create-assignment-section" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start animate-slide-up" style={{ animationDelay: '120ms' }}>
          {/* Left: Assignment Form Card (8 cols) */}
          <form id="assignment-form" className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-lg" noValidate>
            <div id="form-error-box" hidden className="p-3 rounded bg-error-container border border-error/30 text-on-error-container flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
              <p id="form-error-msg" className="font-body text-body-sm"></p>
            </div>

            {/* Section A: Select Programme */}
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="font-title text-title-lg text-umber pb-2 border-b border-outline-variant w-full">Section A · Choose Programme</legend>
              <div className="flex flex-col gap-1 pt-1">
                <label htmlFor="a-programme" className="font-label text-label-md text-umber">Active Organisation Programme <span className="text-primary">*</span></label>
                <select
                  id="a-programme"
                  value={selectedProgramme}
                  onChange={(e) => {
                    setSelectedProgramme(e.target.value);
                    updateProgrammeCard();
                  }}
                  className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-md text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="PRG-SIM-001">Rural STEM Bridge Labs (PRG-SIM-001 · EDUCATION · ACTIVE)</option>
                  <option value="PRG-SIM-002">Mid-Day Nutrition Drive (PRG-SIM-002 · FOOD · ACTIVE)</option>
                  <option value="PRG-SIM-003">Mobile Maternal Clinics (PRG-SIM-003 · HEALTHCARE · ACTIVE)</option>
                  <option value="PRG-SIM-004">Western Ghats Reforestation (PRG-SIM-004 · BIO_DIVERSITY · ACTIVE)</option>
                </select>
              </div>

              {/* Compact Programme Information Card */}
              <div id="programme-info-card" className="p-3.5 rounded bg-surface-container-low border border-outline-variant grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Programme Name</p>
                  <p id="p-name" className="font-title text-title-md text-umber">{programmeInfo.name}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Programme ID</p>
                  <p id="p-id" className="font-mono text-mono-sm text-umber">{programmeInfo.id}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Purpose Category</p>
                  <span className="inline-flex px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-mono text-mono-sm">{programmeInfo.cat}</span>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Duration</p>
                  <p id="p-dates" className="font-body text-body-sm text-umber">{programmeInfo.dates}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Programme Manager</p>
                  <p id="p-manager" className="font-body text-body-sm text-umber">{programmeInfo.manager}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Assigned Workers</p>
                  <p id="p-workers" className="font-mono text-mono-sm text-umber tabular-nums">{programmeInfo.workers}</p>
                </div>
              </div>
            </fieldset>

            {/* Section B: Task Details */}
            <fieldset className="flex flex-col gap-gutter-sm">
              <legend className="font-title text-title-lg text-umber pb-2 border-b border-outline-variant w-full">Section B · Task Information</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-1">
                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="a-title" className="font-label text-label-sm text-umber">Task Title <span className="text-primary">*</span></label>
                  <input
                    id="a-title"
                    type="text"
                    value={form.title}
                    placeholder="e.g. Conduct STEM Learning Session"
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1">
                  <label htmlFor="a-desc" className="font-label text-label-sm text-umber">Task Description <span className="text-primary">*</span></label>
                  <textarea
                    id="a-desc"
                    rows="2"
                    placeholder="Describe field deliverables, safety guidelines, and reporting expectations..."
                    value={form.desc}
                    onChange={(e) => setForm((prev) => ({ ...prev, desc: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    Deliver Grade 8 solar circuit workshop and log student attendance roster at Wardha Learning Centre.
                  </textarea>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-type" className="font-label text-label-sm text-umber">Activity Type <span className="text-primary">*</span></label>
                  <select
                    id="a-type"
                    value={form.type}
                    onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="Training & Session">Training & Session</option>
                    <option value="Meal Distribution">Meal Distribution</option>
                    <option value="Attendance Report">Attendance Report</option>
                    <option value="Health Awareness">Health Awareness</option>
                    <option value="Plantation Monitoring">Plantation Monitoring</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-location" className="font-label text-label-sm text-umber">Approved Programme Location</label>
                  <input
                    id="a-location"
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-start" className="font-label text-label-sm text-umber">Start Date <span className="text-primary">*</span></label>
                  <input
                    id="a-start"
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-due" className="font-label text-label-sm text-umber">Due Date <span className="text-primary">*</span></label>
                  <input
                    id="a-due"
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-priority" className="font-label text-label-sm text-umber">Priority</label>
                  <select
                    id="a-priority"
                    value={form.priority}
                    onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-deliverable" className="font-label text-label-sm text-umber">Expected Deliverable</label>
                  <input
                    id="a-deliverable"
                    type="text"
                    value={form.deliverable}
                    onChange={(e) => setForm((prev) => ({ ...prev, deliverable: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-qty" className="font-label text-label-sm text-umber">Target Quantity</label>
                  <input
                    id="a-qty"
                    type="number"
                    min="1"
                    value={form.qty}
                    onChange={(e) => setForm((prev) => ({ ...prev, qty: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-mono text-mono-sm text-umber tabular-nums focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="a-unit" className="font-label text-label-sm text-umber">Unit of Measurement</label>
                  <input
                    id="a-unit"
                    type="text"
                    value={form.unit}
                    onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                    className="w-full rounded border border-outline-variant bg-surface px-3 py-2 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </fieldset>

            {/* Section C: Select Employees / Field Workers */}
            <fieldset className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-outline-variant">
                <div>
                  <legend className="font-title text-title-lg text-umber">Section C · Assign to Staff</legend>
                  <p className="font-body text-body-sm text-on-surface-variant">Select the employees or field workers responsible for completing this task.</p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm self-start`}>
                  {selectedWorkers.length} worker{selectedWorkers.length === 1 ? '' : 's'} selected
                </span>
              </div>

              {/* Worker Search & Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm pt-1">
                <div className="sm:col-span-2 relative">
                  <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
                  <input
                    id="w-search"
                    type="search"
                    placeholder="Search worker name or ID..."
                    aria-label="Search worker"
                    value={workerSearch}
                    onChange={(e) => setWorkerSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded border border-outline-variant bg-surface text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
                <select
                  id="w-role-filter"
                  aria-label="Filter by role"
                  value={workerRoleFilter}
                  onChange={(e) => setWorkerRoleFilter(e.target.value)}
                  className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Roles</option>
                  <option value="Field Coordinator">Field Coordinator</option>
                  <option value="Field Worker">Field Worker</option>
                  <option value="Programme Assistant">Programme Assistant</option>
                </select>
                <select
                  id="w-load-filter"
                  aria-label="Filter by workload"
                  value={workerLoadFilter}
                  onChange={(e) => setWorkerLoadFilter(e.target.value)}
                  className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="ALL">All Workloads</option>
                  <option value="LOW">Low (≤ 1 task)</option>
                  <option value="MOD">Moderate (2+ tasks)</option>
                </select>
              </div>

              {/* Selectable Worker Cards Grid */}
              <div id="worker-cards-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-1">
                {filteredWorkers.length === 0 ? (
                  <p className="sm:col-span-2 p-4 rounded border border-outline-variant bg-surface text-center font-body text-body-sm text-on-surface-variant">
                    No available workers match your filters.
                  </p>
                ) : (
                  filteredWorkers.map((w, i) => (
                    <label
                      key={w.id}
                      className={`p-3 rounded-md ${w.selected ? 'border-primary bg-primary-container/25' : 'border-outline-variant bg-surface'} flex items-start justify-between gap-3 cursor-pointer transition-colors animate-slide-up`}
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">{w.initials}</div>
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-umber truncate">{w.name}</p>
                          <p className="font-mono text-mono-sm text-on-surface-variant">{w.id}</p>
                          <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{w.role} · <span className="font-mono text-mono-sm text-umber">0{w.assignments}</span> active</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        data-worker-id={w.id}
                        checked={w.selected}
                        onChange={() => toggleWorker(w.id)}
                        className="mt-1 rounded border-outline text-primary focus:ring-primary cursor-pointer"
                      />
                    </label>
                  ))
                )}
              </div>
            </fieldset>

            {/* Section D: Assign Responsibilities */}
            <fieldset id="responsibilities-section" className="flex flex-col gap-gutter-sm">
              <legend className="font-title text-title-lg text-umber pb-2 border-b border-outline-variant w-full">Section D · Assign Responsibilities</legend>
              <p className="font-body text-body-sm text-on-surface-variant">Define individual responsibility and task ownership for each selected worker.</p>
              <div id="responsibility-rows" className="flex flex-col gap-gutter-sm">
                {selectedWorkers.length === 0 ? (
                  <p className="p-3 rounded bg-surface border border-outline-variant font-body text-body-sm text-on-surface-variant">Select at least one worker above to assign individual responsibilities.</p>
                ) : (
                  selectedWorkers.map((w) => (
                    <div key={w.id} className="p-3 rounded border border-outline-variant bg-surface grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-4">
                        <p className="font-label text-label-md text-umber">{w.name}</p>
                        <p className="font-mono text-mono-sm text-on-surface-variant">{w.id} · {w.role}</p>
                      </div>
                      <div className="sm:col-span-3">
                        <select
                          aria-label={`Ownership for ${w.name}`}
                          value={w.ownership}
                          onChange={(e) => setWorkerOwnership(w.id, e.target.value)}
                          className="w-full rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                        >
                          <option value="Primary">Primary Owner</option>
                          <option value="Assisting">Assisting</option>
                        </select>
                      </div>
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={w.resp}
                          aria-label={`Responsibility for ${w.name}`}
                          onChange={(e) => setWorkerResp(w.id, e.target.value)}
                          className="w-full rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </fieldset>
          </form>

          {/* Right: Sticky Assignment Summary Panel (4 cols) */}
          <aside aria-label="Assignment summary" className="lg:col-span-4 lg:sticky lg:top-24 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md md:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-umber">Assignment Summary</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Review details before dispatching to selected workers.</p>
            </div>

            <dl className="flex flex-col gap-2.5 p-3.5 rounded bg-surface border border-outline-variant">
              <div className="flex items-start justify-between gap-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Programme</dt>
                <dd id="sum-programme" className="font-body text-body-sm text-umber font-medium text-right">{programmeInfo.name}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Task Title</dt>
                <dd id="sum-title" className="font-body text-body-sm text-umber text-right">{form.title || 'Untitled Task'}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Start Date</dt>
                <dd id="sum-start" className="font-mono text-mono-sm text-umber">{form.startDate || '—'}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Due Date</dt>
                <dd id="sum-due" className="font-mono text-mono-sm text-umber">{form.dueDate || '—'}</dd>
              </div>
              <div className="flex items-start justify-between gap-2">
                <dt className="font-label text-label-sm text-on-surface-variant">Priority</dt>
                <dd id="sum-priority" className="font-label text-label-sm text-umber">{form.priority}</dd>
              </div>
              <div className="flex items-start justify-between gap-2 pt-2 border-t border-outline-variant">
                <dt className="font-label text-label-md text-umber">Selected Workers</dt>
                <dd id="sum-count" className="font-mono text-title-md text-primary tabular-nums">{selectedWorkers.length}</dd>
              </div>
              <div>
                <p id="sum-workers-list" className="font-body text-body-sm text-on-surface-variant">{selectedWorkers.length ? selectedWorkers.map((w) => w.name).join(', ') : 'No workers selected'}</p>
              </div>
            </dl>

            <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0 mt-0.5" aria-hidden="true">info</span>
              <p className="font-body text-body-sm text-on-surface-variant">
                Assigned workers must accept the task before execution. Completion requires separate supervisor evidence review.
              </p>
            </div>

            <div className="hidden lg:flex flex-col gap-2">
              <button
                id="assign-task-btn"
                type="button"
                className="w-full py-2.5 px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-lg shadow-sm transition-colors cursor-pointer"
                onClick={submitAssignment}
              >
                Assign Task
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="save-draft-btn"
                  type="button"
                  className="py-2 px-3 rounded border border-outline-variant bg-surface-container-low hover:bg-surface-container text-umber font-label text-label-md cursor-pointer"
                  onClick={saveDraft}
                >
                  Save as Draft
                </button>
                <button
                  id="cancel-assign-btn"
                  type="button"
                  className="py-2 px-3 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-umber font-label text-label-md cursor-pointer"
                  onClick={() => {
                    setForm(defaultForm);
                    setSelectedProgramme('PRG-SIM-001');
                    setWorkers(initialWorkers);
                    setBannerOpen(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </aside>
        </section>

        {/* Existing Assignments Table Section */}
        <section id="existing-assignments-section" aria-label="Current Programme Assignments" className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm flex flex-col animate-slide-up" style={{ animationDelay: '180ms' }}>
          <div className="p-gutter-md md:px-gutter-lg border-b border-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-umber">Current Programme Assignments</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Track active worker assignments, acceptance status, and task deadlines.</p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative">
                <span className="material-symbols-outlined text-[16px] text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true">search</span>
                <input
                  id="asn-search"
                  type="search"
                  placeholder="Search ID, task, worker..."
                  aria-label="Search assignments"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded border border-outline-variant bg-surface text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <select
                id="asn-status-filter"
                aria-label="Filter assignment status"
                value={activeFilter}
                onChange={(e) => setActiveFilter(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 text-body-sm text-umber focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="all">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING_ACCEPTANCE">PENDING_ACCEPTANCE</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="OVERDUE">OVERDUE</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {/* Desktop Table */}
          <div id="asn-table-wrap" className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assignment ID</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Programme</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Task</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assigned Worker(s)</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assigned Date</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Due Date</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-3 py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
                </tr>
              </thead>
              <tbody id="asn-tbody" className="divide-y divide-outline-variant">
                {filteredAssignments.map((a, i) => {
                  const statusConfig = getStatusConfig(a.status);
                  return (
                    <tr
                      key={a.id}
                      className="hover:bg-surface-container-low/60 transition-colors cursor-pointer animate-slide-up"
                      style={{ animationDelay: `${i * 50}ms` }}
                      onClick={() => handleViewAssignment(a.id)}
                    >
                      <td className="px-3 py-3 font-mono text-mono-sm text-umber whitespace-nowrap">{a.id}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant">{a.programme}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-umber font-medium">{a.desc.length > 40 ? a.desc.slice(0, 40) + '...' : a.desc}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-umber">{a.worker}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-on-surface-variant whitespace-nowrap">{formatDate(a.startDate)}</td>
                      <td className="px-3 py-3 font-body text-body-sm text-umber whitespace-nowrap">{formatDate(a.endDate)}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusConfig.bg} ${statusConfig.text}`}>
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        <button type="button" className="font-label text-label-md text-primary hover:underline cursor-pointer">View</button>
                      </td>
                    </tr>
                  );
                })}
                {filteredAssignments.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-8 text-center">
                      <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50 mb-4 block" aria-hidden="true">assignment_ind</span>
                      <h3 className="font-title text-title-md text-umber mb-2">No assignments found</h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {searchQuery || activeFilter !== 'all' || categoryFilter
                          ? 'Try adjusting your filters or search terms.'
                          : 'No assignments have been created yet.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div id="asn-mobile-wrap" className="md:hidden divide-y divide-outline-variant">
            {filteredAssignments.map((a, i) => {
              const statusConfig = getStatusConfig(a.status);
              return (
                <article
                  key={a.id}
                  className="p-gutter-md flex flex-col gap-2 cursor-pointer animate-slide-up"
                  style={{ animationDelay: `${i * 60}ms` }}
                  onClick={() => handleViewAssignment(a.id)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-umber">{a.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusConfig.bg} ${statusConfig.text}`}>
                      {statusConfig.label}
                    </span>
                  </div>
                  <p className="font-title text-title-md text-umber">{a.desc.length > 40 ? a.desc.slice(0, 40) + '...' : a.desc}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{a.programme} · {a.worker}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-body text-body-sm text-on-surface-variant">Due: {formatDate(a.endDate)}</span>
                    <button type="button" className="font-label text-label-md text-primary">View Details →</button>
                  </div>
                </article>
              );
            })}
            {filteredAssignments.length === 0 && (
              <div className="p-gutter-xl text-center">
                <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50 mb-4 block" aria-hidden="true">assignment_ind</span>
                <h3 className="font-title text-title-md text-umber mb-2">No assignments found</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {searchQuery || activeFilter !== 'all' || categoryFilter
                    ? 'Try adjusting your filters or search terms.'
                    : 'No assignments have been created yet.'}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Assignment Details Right-Side Drawer */}
      <div id="details-drawer" hidden={!detailsDrawerOpen} className="fixed inset-0 z-50 flex justify-end">
        <div id="details-backdrop" className="fixed inset-0 bg-umber/50" onClick={closeDetailsDrawer} />
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
          className="relative z-10 w-full max-w-xl min-h-[1024px] bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col">
            <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-start justify-between gap-gutter-md bg-surface-container-low">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h2 id="drawer-title" className="font-mono text-title-lg text-umber">
                    {activeAsn?.id || 'ASN-SIM-001'}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      activeAsn ? getStatusConfig(activeAsn.status).bg : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {activeAsn?.status || 'ACTIVE'}
                  </span>
                </div>
                <p id="drawer-task" className="font-title text-title-md text-umber">
                  {activeAsn?.desc || 'Conduct STEM Learning Session'}
                </p>
              </div>
              <button id="close-details-drawer" type="button" aria-label="Close details drawer" className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container cursor-pointer" onClick={closeDetailsDrawer}>
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-gutter-lg flex flex-col gap-gutter-lg">
              <section className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assignment Information</h3>
                <div className="p-3.5 rounded bg-surface border border-outline-variant grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <p className="font-label text-label-sm text-on-surface-variant">Programme</p>
                    <p className="font-body text-body-sm text-umber font-medium">{activeAsn?.programme || 'Rural STEM Bridge Labs'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="font-label text-label-sm text-on-surface-variant">Description</p>
                    <p className="font-body text-body-sm text-umber">{activeAsn?.desc || 'Deliver Grade 8 solar circuit workshop and log student attendance roster at Wardha Learning Centre.'}</p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Assigned Date</p>
                    <p className="font-mono text-mono-sm text-umber">{formatDate(activeAsn?.startDate || '2026-04-01')}</p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant">Due Date &amp; Priority</p>
                    <p className="font-mono text-mono-sm text-umber">{formatDate(activeAsn?.endDate || '2027-03-31')} · Medium</p>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Assigned Workers &amp; Ownership</h3>
                <div id="d-workers-list" className="flex flex-col gap-2">
                  <div className="p-3 rounded border border-outline-variant bg-surface flex items-center justify-between gap-2">
                    <div>
                      <p className="font-label text-label-md text-umber">{activeAsn?.worker || 'Rahul Sharma'}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">{activeAsn?.workerId || 'FW-SIM-024'} · Primary Owner</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-low font-label text-label-sm text-umber">{activeAsn?.acceptance || 'Accepted'}</span>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Progress &amp; Evidence Status</h3>
                <div className="p-3.5 rounded bg-surface border border-outline-variant flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Linked Activity Submissions</span>
                    <span className="font-mono text-mono-sm text-umber">{activeAsn?.submissions || '1 Record'}</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm">
                    <span className="text-on-surface-variant">Evidence Verification</span>
                    <span className={`font-label text-label-sm ${activeAsn?.evStatus?.includes('Approved') ? 'text-success' : 'text-warning'}`}>
                      {activeAsn?.evStatus || 'Pending Supervisor Review'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant pt-1">
                    Task completion does not imply verified impact; supervisor sign-off is required separately.
                  </p>
                </div>
              </section>
            </div>
          </div>

          <div className="px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface-container-low flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button id="d-reassign-btn" type="button" className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest hover:bg-surface-container text-umber font-label text-label-sm cursor-pointer">Reassign Worker</button>
              <button id="d-cancel-btn" type="button" className="px-3 py-1.5 rounded border border-error/30 bg-error-container text-on-error-container font-label text-label-sm cursor-pointer">Cancel Assignment</button>
            </div>
            <a href="/admin-activities" className="font-label text-label-md text-primary hover:underline">View Submissions →</a>
          </div>
        </aside>
      </div>
    </PageLayout>
  );
}

export default AdminAssignmentsPage;

import { useState, useEffect } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';

// Admin Employee Assignments Page
// NGO Administrator - Card-grid layout for viewing and managing employee assignments

export function AdminAssignmentsPage() {
  // Navigation items for Admin sidebar
  const adminNavigationItems = [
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

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Assignments' },
  ];

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Mock data for assignments
  const mockAssignments = [
    {
      id: 'ASG-001',
      programme: 'Rural STEM Bridge Labs',
      programmeCode: 'PRG-EDU-02',
      category: 'EDUCATION',
      employee: 'Arjun Deshmukh',
      employeeId: 'EMP-042-008',
      role: 'Field Coordinator',
      department: 'Field Operations',
      startDate: '2026-04-01',
      endDate: '2027-03-31',
      status: 'active',
      location: 'Satara District, Maharashtra',
      hoursLogged: 342,
      tasksCompleted: 28,
    },
    {
      id: 'ASG-002',
      programme: 'Mid-Day Nutrition Drive',
      programmeCode: 'PRG-FOD-01',
      category: 'FOOD',
      employee: 'Meera Joshi',
      employeeId: 'EMP-042-014',
      role: 'Supervisor',
      department: 'Operations',
      startDate: '2026-06-15',
      endDate: '2027-06-14',
      status: 'active',
      location: 'Pune District, Maharashtra',
      hoursLogged: 518,
      tasksCompleted: 45,
    },
    {
      id: 'ASG-003',
      programme: 'Western Ghats Reforestation',
      programmeCode: 'PRG-BIO-04',
      category: 'BIO_DIVERSITY',
      employee: 'Vikram Patil',
      employeeId: 'EMP-042-019',
      role: 'Field Worker',
      department: 'Field Operations',
      startDate: '2026-08-01',
      endDate: '2027-07-31',
      status: 'pending',
      location: 'Kolhapur District, Maharashtra',
      hoursLogged: 0,
      tasksCompleted: 0,
    },
    {
      id: 'ASG-004',
      programme: 'Core Compliance & Field Ops',
      programmeCode: 'PRG-OPS-05',
      category: 'OPERATIONS',
      employee: 'Priya Nair',
      employeeId: 'EMP-042-001',
      role: 'NGO Administrator',
      department: 'Administration',
      startDate: '2025-04-01',
      endDate: '2026-03-31',
      status: 'completed',
      location: 'All Districts',
      hoursLogged: 1240,
      tasksCompleted: 156,
    },
    {
      id: 'ASG-005',
      programme: 'Rural STEM Bridge Labs',
      programmeCode: 'PRG-EDU-02',
      category: 'EDUCATION',
      employee: 'Anita Desai',
      employeeId: 'EMP-042-003',
      role: 'Finance Officer',
      department: 'Finance',
      startDate: '2026-05-01',
      endDate: '2027-04-30',
      status: 'active',
      location: 'Satara District, Maharashtra',
      hoursLogged: 267,
      tasksCompleted: 19,
    },
    {
      id: 'ASG-006',
      programme: 'Mid-Day Nutrition Drive',
      programmeCode: 'PRG-FOD-01',
      category: 'FOOD',
      employee: 'Rajesh Kumar',
      employeeId: 'EMP-042-002',
      role: 'Field Coordinator',
      department: 'Field Operations',
      startDate: '2026-07-01',
      endDate: '2027-06-30',
      status: 'pending',
      location: 'Pune District, Maharashtra',
      hoursLogged: 0,
      tasksCompleted: 0,
    },
  ];

  useEffect(() => {
    setTimeout(() => {
      setAssignments(mockAssignments);
      setAssignmentsLoading(false);
    }, 500);
  }, []);

  const getStatusConfig = (status) => {
    const configs = {
      active: { bg: 'bg-success-container', text: 'text-on-success-container', label: 'Active', icon: 'check_circle' },
      pending: { bg: 'bg-warning-container', text: 'text-on-warning-container', label: 'Pending', icon: 'schedule' },
      completed: { bg: 'bg-surface-container', text: 'text-on-surface-variant', label: 'Completed', icon: 'task_alt' },
    };
    return configs[status] || configs.active;
  };

  const getCategoryConfig = (category) => {
    const configs = {
      EDUCATION: { bg: 'bg-primary-container/30', text: 'text-primary', icon: 'school' },
      FOOD: { bg: 'bg-success-container/30', text: 'text-success', icon: 'restaurant' },
      HEALTHCARE: { bg: 'bg-error-container/30', text: 'text-error', icon: 'local_hospital' },
      BIO_DIVERSITY: { bg: 'bg-tertiary-container/30', text: 'text-tertiary', icon: 'park' },
      OPERATIONS: { bg: 'bg-secondary-container/30', text: 'text-secondary', icon: 'settings' },
    };
    return configs[category] || { bg: 'bg-surface-container', text: 'text-on-surface-variant', icon: 'folder' };
  };

  const filteredAssignments = assignments.filter((assignment) => {
    if (activeFilter !== 'all' && assignment.status !== activeFilter) return false;
    if (categoryFilter && assignment.category !== categoryFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        assignment.programme.toLowerCase().includes(query) ||
        assignment.employee.toLowerCase().includes(query) ||
        assignment.programmeCode.toLowerCase().includes(query) ||
        assignment.employeeId.toLowerCase().includes(query) ||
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

  const handleNewAssignment = () => {
    // In real app: open modal or navigate to create assignment page
    console.log('Create new assignment');
    alert('Create Assignment modal would open here (SIMULATED)');
  };

  if (assignmentsLoading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/admin-assignments"
        pageTitle="Employee Assignments"
        pageDescription="View and manage staff assignments across programmes with real-time status tracking."
      >
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">Employee Assignments</h1>
              <p className="font-body text-body-md text-on-surface-variant">View and manage staff assignments across programmes with real-time status tracking.</p>
            </div>
          </div>
          <div className="flex flex-col gap-gutter-md" role="status" aria-live="polite">
            <div className="p-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col items-center justify-center min-h-[200px]">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-primary/20 border-t-primary mx-auto mb-4"></div>
              <p className="font-body text-body-md text-on-surface-variant">Loading assignments...</p>
            </div>
          </div>
        </main>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-assignments"
      pageTitle="Employee Assignments"
      pageDescription="View and manage staff assignments across programmes with real-time status tracking."
      headerActions={
        <button
          type="button"
          id="new-assignment-btn"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm cursor-pointer self-start"
          onClick={handleNewAssignment}
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
          <span>New Assignment</span>
        </button>
      }
    >
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Total Assignments</p>
            <p className="font-headline text-headline-md text-umber mt-1">{assignments.length}</p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Active</p>
            <p className="font-headline text-headline-md text-success mt-1">
              {assignments.filter(a => a.status === 'active').length}
            </p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Pending</p>
            <p className="font-headline text-headline-md text-warning mt-1">
              {assignments.filter(a => a.status === 'pending').length}
            </p>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm">
            <p className="font-label text-label-sm text-on-surface-variant">Completed</p>
            <p className="font-headline text-headline-md text-on-surface-variant mt-1">
              {assignments.filter(a => a.status === 'completed').length}
            </p>
          </article>
        </div>

        {/* Filters & Search */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Assignment status filters">
            {['all', 'active', 'pending', 'completed'].map((filter) => (
              <button
                key={filter}
                role="tab"
                aria-selected={activeFilter === filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-gutter-md py-2 rounded-md font-label text-label-md transition-colors ${
                  activeFilter === filter
                    ? 'bg-primary text-on-primary'
                    : 'text-umber-container/85 hover:bg-umber-hover hover:text-on-umber'
                }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {/* Search & Additional Filters */}
          <div className="flex flex-col md:flex-row gap-gutter-md items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <span className="material-symbols-outlined absolute left-gutter-sm top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant" aria-hidden="true">search</span>
              <input
                type="search"
                id="assignment-search"
                placeholder="Search by programme, employee, location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-gutter-md pl-10 py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Search assignments"
              />
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="category-filter" className="font-label text-label-sm text-on-surface-variant hidden sm:block">Category:</label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                <option value="EDUCATION">Education</option>
                <option value="FOOD">Food</option>
                <option value="HEALTHCARE">Healthcare</option>
                <option value="BIO_DIVERSITY">Bio-diversity</option>
                <option value="OPERATIONS">Operations</option>
              </select>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="date-filter" className="font-label text-label-sm text-on-surface-variant hidden sm:block">Date:</label>
              <select
                id="date-filter"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by date range"
              >
                <option value="">All Time</option>
                <option value="current">Current Month</option>
                <option value="quarter">Current Quarter</option>
                <option value="year">Current Year</option>
              </select>
            </div>
          </div>
        </section>

        {/* Assignments Card Grid */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden">
          {filteredAssignments.length === 0 ? (
            <div className="p-gutter-xl text-center" role="status">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50 mb-4 block" aria-hidden="true">assignment_ind</span>
              <h3 className="font-title text-title-md text-umber mb-2">No assignments found</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {searchQuery || activeFilter !== 'all' || categoryFilter
                  ? 'Try adjusting your filters or search terms.'
                  : 'No assignments have been created yet.'}
              </p>
              {(searchQuery || activeFilter !== 'all' || categoryFilter) && (
                <button
                  type="button"
                  onClick={() => { setSearchQuery(''); setActiveFilter('all'); setCategoryFilter(''); }}
                  className="mt-4 inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">refresh</span>
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          ) : (
            <div className="p-gutter-lg" role="list" aria-label="Employee assignments">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {filteredAssignments.map((assignment) => {
                  const statusConfig = getStatusConfig(assignment.status);
                  const categoryConfig = getCategoryConfig(assignment.category);

                  return (
                    <article
                      key={assignment.id}
                      className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md shadow-sm hover:shadow-md transition-shadow flex flex-col"
                      role="listitem"
                    >
                      {/* Header with ID and Status */}
                      <div className="flex items-start justify-between gap-gutter-sm mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-mono-sm text-on-surface-variant">{assignment.id}</span>
                          <span className={`px-2 py-0.5 rounded-full font-label text-label-xs ${statusConfig.bg} ${statusConfig.text}`}>
                            <span className="material-symbols-outlined text-[12px] mr-1" aria-hidden="true">{statusConfig.icon}</span>
                            {statusConfig.label}
                          </span>
                        </div>
                      </div>

                      {/* Programme Info */}
                      <div className="mb-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded font-mono text-mono-xs ${categoryConfig.bg} ${categoryConfig.text}`}>
                            <span className="material-symbols-outlined text-[12px] mr-1" aria-hidden="true">{categoryConfig.icon}</span>
                            {assignment.category}
                          </span>
                        </div>
                        <h3 className="font-title text-title-md text-umber line-clamp-1">{assignment.programme}</h3>
                        <p className="font-mono text-mono-sm text-on-surface-variant">{assignment.programmeCode}</p>
                      </div>

                      {/* Employee Info */}
                      <div className="border-t border-outline-variant pt-3 mb-3">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-umber/10 flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-umber text-[20px]">person</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-body text-body-md text-umber font-medium truncate">{assignment.employee}</p>
                            <p className="font-mono text-mono-sm text-on-surface-variant">{assignment.employeeId}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2 py-0.5 rounded bg-surface-container-lowest text-body-sm text-on-surface">{assignment.role}</span>
                          <span className="px-2 py-0.5 rounded bg-surface-container-lowest text-body-sm text-on-surface">{assignment.department}</span>
                        </div>
                      </div>

                      {/* Dates & Location */}
                      <div className="space-y-2 mb-3 text-body-sm">
                        <div className="flex items-center gap-2 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">event</span>
                          <span>{formatDate(assignment.startDate)} – {formatDate(assignment.endDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-on-surface-variant">
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">location_on</span>
                          <span className="truncate">{assignment.location}</span>
                        </div>
                      </div>

                      {/* Progress Metrics */}
                      <div className="mt-auto pt-3 border-t border-outline-variant">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-2 rounded bg-surface-container-lowest">
                            <p className="font-label text-label-xs text-on-surface-variant">Hours Logged</p>
                            <p className="font-mono text-mono-md text-umber tabular-nums">{assignment.hoursLogged.toLocaleString()}</p>
                          </div>
                          <div className="p-2 rounded bg-surface-container-lowest">
                            <p className="font-label text-label-xs text-on-surface-variant">Tasks Completed</p>
                            <p className="font-mono text-mono-md text-umber tabular-nums">{assignment.tasksCompleted}</p>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          className="flex-1 px-gutter-sm py-2 rounded-md border border-outline-variant text-body-sm text-umber hover:bg-surface-container-lowest transition-colors cursor-pointer font-label"
                          aria-label={`View details for ${assignment.employee}`}
                        >
                          <span className="material-symbols-outlined text-[16px] mr-1" aria-hidden="true">visibility</span>
                          View
                        </button>
                        <button
                          type="button"
                          className="flex-1 px-gutter-sm py-2 rounded-md bg-primary text-on-primary text-body-sm hover:bg-primary-hover transition-colors cursor-pointer font-label"
                          aria-label={`Edit assignment for ${assignment.employee}`}
                        >
                          <span className="material-symbols-outlined text-[16px] mr-1" aria-hidden="true">edit</span>
                          Edit
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </PageLayout>
  );
}

export default AdminAssignmentsPage;
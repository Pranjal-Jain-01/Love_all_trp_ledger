import { useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PageLayout } from '../../components/layout/PageLayout';
import { useAuth } from '../../context/AuthContext';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { apiClient } from '../../services/api';
import { useApi } from '../../hooks/useApi';
import DataError from '../../components/common/DataError';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { StaggeredList } from '../../components/animations';

// Field Worker Dashboard Page - Role Guarded
// Only visible when logged in as a field worker. Admins view field data
// through the admin dashboard; unauthenticated users are sent to login.
//
// Data is loaded from the backend:
//   GET /api/workers/assigned-programmes   -> My Assigned Programmes
//   GET /api/prototype-ledger/meal-records -> Recent Activity Submissions +
//                                             Verification Status summary

const APPROVAL_STATE_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Correction Requested',
};

const APPROVAL_STATE_CLASSES = {
  pending: 'bg-warning-container text-on-warning-container',
  approved: 'bg-success-container text-on-success-container',
  rejected: 'bg-error-container text-on-error-container',
};

export function FieldDashboardPage() {
  const { user, loading: authLoading, isAuthenticated, isField, logout } = useAuth();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();

  // Role guard: field worker dashboard is for field workers only.
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate(routes.auth.login);
      return;
    }
    if (!isField) {
      // Admins and other roles see field data through their own dashboard.
      navigate(routes.admin.dashboard);
      return;
    }
  }, [authLoading, isAuthenticated, isField, navigate]);

  // --- Data-fetching hooks run unconditionally (Rules of Hooks) ---
  // Placed before every early return so React calls them in the same order on
  // every render. Fetching starts only once the session is authenticated and
  // the user is a field worker, and re-runs when the session becomes ready.
  const ready = isAuthenticated && isField;
  const {
    data: programmesData,
    loading: programmesLoading,
    error: programmesError,
    refetch: refetchProgrammes,
  } = useApi(() => apiClient.get('/workers/assigned-programmes'), [ready], { immediate: ready });
  const {
    data: mealsData,
    loading: mealsLoading,
    error: mealsError,
    refetch: refetchMeals,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records'), [ready], { immediate: ready });

  const refetch = useCallback(() => {
    refetchProgrammes();
    refetchMeals();
  }, [refetchProgrammes, refetchMeals]);

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
        <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
          hourglass_empty
        </span>
        <p className="font-body text-body-md text-on-surface-variant">Loading Field Worker Dashboard...</p>
      </div>
    );
  }

  const loading = programmesLoading || mealsLoading;
  const error = programmesError;

  // Worker identity from the auth session.
  const worker = {
    name: (user && user.name) || 'Field Worker',
    id: (user && user.id) || '-',
    organisation: currentOrganisation?.name || (user && user.organisation) || '-',
    initials: (user && user.initials) || 'FW',
  };

  const assignments = programmesData?.programmes ?? [];
  const assignedProgrammes = assignments
    .map((assignment) => assignment.programme ? { ...assignment.programme, role: assignment.role } : assignment)
    .filter((programme) => programme?.id);
  const meals = mealsData?.records ?? [];

  const statusCards = [
    {
      label: 'Assigned Programmes',
      value: String(assignedProgrammes.length),
      icon: 'assignment',
      iconColor: 'text-umber',
      detail: 'Active programme assignments.',
    },
    {
      label: 'Due Today',
      value: '-',
      icon: 'calendar_today',
      iconColor: 'text-primary',
      detail: 'Task due dates are not available.',
    },
    {
      label: 'Submitted Activities',
      value: mealsError ? '-' : String(meals.length),
      icon: 'task_alt',
      iconColor: 'text-success',
      detail: 'Logged from backend meal records.',
    },
    {
      label: 'Pending Verification',
      value: mealsError ? '-' : String(meals.filter((m) => m.approvalState === 'pending').length),
      icon: 'pending_actions',
      iconColor: 'text-warning',
      detail: 'Awaiting supervisor review.',
    },
  ];

  const quickActions = [
    {
      label: 'Scan QR / Job ID',
      icon: 'qr_code_scanner',
      desc: 'Scan your assigned programme or activity QR code.',
      href: '/field-entry',
      className: 'border border-outline-variant hover:border-primary text-umber',
    },
   
    {
      label: 'My Assignments',
      icon: 'assignment',
      desc: 'View tasks assigned to you.',
      href: '#tasks',
      className: 'border border-outline-variant hover:border-primary text-umber',
    },
  ];

  const recentSubmissions = meals.map((meal, i) => ({
    id: meal.recordId || `MEAL-${i + 1}`,
    programme: meal.jobId || 'Meal activity',
    title: `Meal distribution - ${meal.mealCount} meals`,
    evidence: meal.photoAsset ? 'Attached' : 'Not attached',
    date: meal.time ? formatDate(meal.time) : '-',
    status: APPROVAL_STATE_LABELS[meal.approvalState] || meal.approvalState || 'Pending Review',
    statusClass: APPROVAL_STATE_CLASSES[meal.approvalState] || 'bg-outline-variant text-on-outline-variant',
  }));

  const approvalCounts = meals.reduce((acc, meal) => {
    const state = meal.approvalState || 'pending';
    acc[state] = (acc[state] || 0) + 1;
    return acc;
  }, {});

  const verificationSummary = [
    { label: 'Approved', value: mealsError ? '-' : String(approvalCounts.approved || 0), color: 'text-success', bg: 'bg-success-container/60', border: 'border-success/20' },
    { label: 'Pending', value: mealsError ? '-' : String(approvalCounts.pending || 0), color: 'text-warning', bg: 'bg-warning-container/60', border: 'border-warning/20' },
    { label: 'Correction', value: mealsError ? '-' : String(approvalCounts.rejected || 0), color: 'text-error', bg: 'bg-error-container/60', border: 'border-error/20' },
  ];

  return (
    <PageLayout
      navigationItems={[
        { path: '/field-dashboard', label: 'Dashboard', icon: 'dashboard' },
        { path: '/field-submit-activity', label: 'Submit Activity Record', icon: 'add_task' },
        {
          path: '/field-submissions',
          label: 'My Submissions',
          icon: 'fact_check',
          badge: mealsError ? undefined : String(meals.length),
          badgeClass: 'bg-warning-container text-on-warning-container',
        },
        { path: '/field-id-pass', label: 'ID Pass', icon: 'badge' },
      ]}
      activeRoute="/field-dashboard"
      organisation={{ name: worker.organisation }}
      sidebarTitle="Field Operations"
      sidebarSubtitle="ASIP - Atria Foundation"
      breadcrumbs={[
        { label: 'Field Worker', href: '/field-dashboard' },
        { label: 'Field Dashboard' },
      ]}
      user={{ name: worker.name, role: 'Field Worker', initials: worker.initials }}
      showSearch={false}
      profileMenuItems={[
        { href: '/', label: 'Sign Out' },
      ]}
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
          <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
            hourglass_empty
          </span>
          <p className="font-body text-body-md text-on-surface-variant">Loading Field Worker Dashboard...</p>
        </div>
      ) : error ? (
        <DataError onRetry={refetch} message={programmesError?.message} />
      ) : (
        <>
          {/* Welcome Header */}
          <section aria-label="Welcome header" className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                  FIELD WORKER
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant">{worker.id}</span>
              </div>
              <h1 className="font-headline text-headline-lg text-umber">Good Morning, {worker.name}!</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Welcome back. Here is your field activity overview. - {worker.organisation}
              </p>
            </div>
            <Link to="/field-entry" className="inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm self-start">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">add_circle</span>
              <span> Record New Activity</span>
            </Link>
          </section>

          {/* Daily Overview Cards */}
          <section aria-label="Daily overview metrics" className="mt-gutter-md grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            
              {statusCards.map((card, i) => (
                <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-1 h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-on-surface-variant">{card.label}</span>
                    <span className={`material-symbols-outlined text-[20px] ${card.iconColor}`} aria-hidden="true">
                      {card.icon}
                    </span>
                  </div>
                  <p className={`font-headline text-headline-md ${card.iconColor} tabular-nums`}>{card.value}</p>
                  <span className="font-body text-body-sm text-on-surface-variant">{card.detail}</span>
                </article>
              ))}
           
          </section>

          {/* Quick Actions */}
          <section aria-labelledby="quick-actions-heading" className="mt-gutter-lg flex flex-col gap-gutter-sm">
            <h2 id="quick-actions-heading" className="font-headline text-headline-md text-umber">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            
                {quickActions.map((action, i) => (
                  <a key={i} href={action.href} className={`${action.className} rounded-md p-gutter-md text-left flex flex-col justify-between gap-gutter-sm transition-colors cursor-pointer h-full`}>
                    <div className="w-10 h-10 rounded-md bg-surface-container-low text-umber flex items-center justify-center">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">{action.icon}</span>
                    </div>
                    <div>
                      <p className="font-title text-title-md text-umber">{action.label}</p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{action.desc}</p>
                    </div>
                  </a>
                ))}
              
            </div>
          </section>

          {/* Main Grid: Tasks (8 cols) + Sidebar (4 cols) */}
          <div className="mt-gutter-lg grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Programmes + Today's Tasks + Recent Submissions */}
            <div className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">

              {/* My Assigned Programmes */}
              <section id="my-programmes" aria-labelledby="programmes-heading" className="flex flex-col gap-gutter-sm">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                  <div>
                    <h2 id="programmes-heading" className="font-headline text-headline-md text-umber">My Assigned Programmes</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">Programmes where you are currently assigned as a field worker, loaded from the backend programme service.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
                  <StaggeredList stagger={60}>
                    {assignedProgrammes.map((prog, i) => (
                      <article key={i} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md h-full">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container text-umber font-label text-label-sm">
                              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">school</span>
                              {prog.status || 'Assigned'}
                            </span>
                          </div>
                          <h3 className="font-title text-title-lg text-umber">{prog.name}</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">{prog.location || 'Location not provided'}</p>
                          <p className="font-body text-body-sm text-on-surface-variant">Assigned Role: <strong className="text-umber">{prog.role}</strong></p>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant border-t border-outline-variant pt-gutter-sm">{prog.description || 'No programme description available.'}</p>
                      </article>
                    ))}
                  </StaggeredList>
                </div>
              </section>

              {/* Today's Assigned Tasks */}
              <section id="todays-tasks" aria-labelledby="tasks-heading" className="flex flex-col gap-gutter-sm">
                <h2 id="tasks-heading" className="font-headline text-headline-md text-umber">Today's Assigned Tasks</h2>
                <div className="flex flex-col gap-gutter-sm">
                  <StaggeredList stagger={50}>
                    {assignedProgrammes.length === 0 ? (
                      <p className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md font-body text-body-sm text-on-surface-variant">No assigned programmes are available.</p>
                    ) : assignedProgrammes.map((programme) => (
                      <article key={programme.id} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                        <div>
                          <h3 className="font-title text-title-md text-umber">{programme.name}</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">{programme.role || 'Assigned field worker'}</p>
                        </div>
                        <a href="/field-submit-activity" className="px-3 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md">Record Activity</a>
                      </article>
                    ))}
                  </StaggeredList>
                </div>
              </section>

              {/* Recent Activity Submissions */}
              <section aria-labelledby="recent-heading" className="flex flex-col gap-gutter-sm">
                <div>
                  <h2 id="recent-heading" className="font-headline text-headline-md text-umber">Recent Activity Submissions</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Submissions are loaded from the backend meal records and reviewed separately by an authorised supervisor before being counted as verified impact.</p>
                </div>
                {mealsError && <DataError onRetry={refetchMeals} message={mealsError.message} />}
                <div hidden={Boolean(mealsError)} className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant">
                      <tr>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Activity &amp; Job ID</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Evidence</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Verification Status</th>
                        <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {recentSubmissions.length === 0 ? (
                        <tr><td colSpan="5" className="px-gutter-md py-6 text-center font-body text-body-sm text-on-surface-variant">No meal submissions have been recorded.</td></tr>
                      ) : recentSubmissions.map((sub, i) => (
                        <tr
                          key={i}
                          className="hover:bg-surface-container-low/50 animate-slide-up"
                          style={{ animationDelay: `${i * 50}ms` }}
                        >
                          <td className="px-gutter-md py-3.5">
                            <p className="font-title text-title-md text-umber">{sub.title}</p>
                            <span className="font-body text-body-sm text-on-surface-variant">{sub.programme}</span>
                          </td>
                          <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant whitespace-nowrap">{sub.date}</td>
                          <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber whitespace-nowrap">{sub.evidence}</td>
                          <td className="px-gutter-md py-3.5 whitespace-nowrap"><span className={`px-2.5 py-0.5 rounded-full ${sub.statusClass} font-label text-label-sm`}>{sub.status}</span></td>
                          <td className="px-gutter-md py-3.5 text-right whitespace-nowrap"><a href="/field-submissions" className="font-label text-label-md text-primary-hover hover:underline">View Details</a></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* Right Sidebar: Verification Status, Notifications, Profile */}
            <div className="xl:col-span-4 flex flex-col gap-gutter-md">
              {/* Verification Status */}
              <section id="verification-summary" aria-labelledby="verif-heading" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <h2 id="verif-heading" className="font-title text-title-lg text-umber">Verification Status</h2>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {verificationSummary.map((item, i) => (
                    <div key={i} className={`p-2.5 rounded-md ${item.bg} ${item.border}`}>
                      <p className={`font-headline text-headline-md ${item.color} tabular-nums`}>{item.value}</p>
                      <span className={`font-label text-label-sm ${item.color.replace('text-success', 'on-success-container').replace('text-warning', 'on-warning-container').replace('text-error', 'on-error-container')}`}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Notifications */}
              <section id="notifications-panel" aria-labelledby="notif-heading" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 id="notif-heading" className="font-title text-title-lg text-umber">Notifications</h2>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">Unavailable</span>
                </div>
                <ul className="flex flex-col divide-y divide-outline-variant">
                  <li className="py-2.5 font-body text-body-sm text-on-surface-variant">Notifications are unavailable.</li>
                </ul>
              </section>

              {/* Worker Profile */}
              <section id="worker-profile" aria-labelledby="profile-heading" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                  <div className="w-11 h-11 rounded-full bg-umber text-on-umber flex items-center justify-center font-title text-title-md shrink-0">{worker.initials}</div>
                  <div className="min-w-0">
                    <h2 id="profile-heading" className="font-title text-title-md text-umber">{worker.name}</h2>
                    <p className="font-mono text-mono-sm text-on-surface-variant">{worker.id} - Field Worker</p>
                  </div>
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span>
                </div>
                <dl className="flex flex-col gap-2 text-body-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-on-surface-variant">Organisation</dt>
                    <dd className="font-label text-umber">{worker.organisation}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-on-surface-variant">Assigned Programmes</dt>
                    <dd className="font-mono text-umber">{assignedProgrammes.length} Active</dd>
                  </div>
                </dl>
                <a href="/" onClick={(e) => { e.preventDefault(); logout(); }} className="w-full mt-1 inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-md border border-outline-variant text-umber hover:bg-surface-container-low font-label text-label-md">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
                  <span>Logout</span>
                </a>
              </section>
            </div>
          </div>
        </>
      )}
    </PageLayout>
  );
}

export default FieldDashboardPage;

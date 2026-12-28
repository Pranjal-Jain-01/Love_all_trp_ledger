import { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';
import { routes } from '../../routes';
import { formatDate } from '../../utils/helpers';
import { SlideUp, StaggeredList, ScaleIn } from '../../components/animations';

const APPROVAL_STATE_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
};

const APPROVAL_STATE_CLASSES = {
  pending: 'bg-warning-container text-on-warning-container',
  approved: 'bg-success-container text-on-success-container',
  rejected: 'bg-error-container text-on-error-container',
};

export function FieldSubmissionsPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showingEmpty, setShowingEmpty] = useState(false);

  const handleToggleEmpty = () => {
    setShowingEmpty((prev) => !prev);
  };

  // Backend data: activity submissions from meal records.
  const {
    data: mealsData,
    loading,
    error,
    refetch,
  } = useApi(() => apiClient.get('/prototype-ledger/meal-records'), []);

  const submissions = (mealsData?.records ?? []).map((meal, i) => ({
    id: meal.id || `MEAL-${i + 1}`,
    programme: (meal.programme && meal.programme.name) || meal.programme || '—',
    title: meal.title || `Meal Record ${meal.id || i + 1}`,
    evidence:
      meal.evidenceCount != null
        ? `${meal.evidenceCount} file(s)`
        : meal.evidence && meal.evidence.length
          ? `${meal.evidence.length} file(s)`
          : '—',
    date: meal.mealDate ? formatDate(meal.mealDate) : '—',
    status: APPROVAL_STATE_LABELS[meal.approvalState] || meal.approvalState || 'Pending Review',
    statusClass: APPROVAL_STATE_CLASSES[meal.approvalState] || 'bg-outline-variant text-on-outline-variant',
  }));

  if (error) {
    return <DataError onRetry={refetch} />;
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
        <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
          hourglass_empty
        </span>
        <p className="font-body text-body-md text-on-surface-variant">Loading Activity Submissions…</p>
      </div>
    );
  }

  return (
    <SlideUp duration={500} delay={60}>
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex">
      {/* Role Guard (field_worker only) */}
      <div
        id="role-guard-banner"
        hidden
        className="bg-error-container border-b border-error/30 text-on-error-container px-gutter-md py-3 flex items-center justify-between gap-gutter-sm"
      >
        <span className="font-label text-label-md">
          Access restricted to Field Worker accounts.
        </span>
        <div className="flex items-center gap-3">
          <a
            href={routes.admin.dashboard}
            className="font-label text-label-sm underline"
          >
            Admin Dashboard
          </a>
          <a href="/" className="font-label text-label-sm underline">
            Sign In
          </a>
        </div>
      </div>

      {/* Persistent Deep Umber Sidebar */}
      <aside
        className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-screen border-r border-umber-hover"
      >
        <div className="flex flex-col">
          <div className="h-16 px-gutter-lg flex items-center gap-gutter-sm border-b border-on-umber/10">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[18px] text-on-primary" aria-hidden="true">
                account_balance
              </span>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-md text-on-umber leading-tight truncate">
                LoveAll Ledger
              </span>
              <span className="font-label text-label-sm text-umber-container/70">
                ASIP · Field Operations
              </span>
            </div>
          </div>
          <div className="px-gutter-md py-gutter-md">
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">
              Field Worker
            </p>
            <nav aria-label="Field Worker navigation" className="flex flex-col gap-1">
              <a
                href={routes.field.dashboard}
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  dashboard
                </span>
                <span>Field Dashboard</span>
              </a>
              <a
                href={routes.field.submitActivity}
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add_task
                </span>
                <span>Submit Activity Record</span>
              </a>
              <a
                href={routes.field.submissions}
                aria-current="page"
                className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md"
              >
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    fact_check
                  </span>
                  <span>My Submissions</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm tabular-nums">
                  {submissions.length}
                </span>
              </a>
              <a
                href={`${routes.field.dashboard}#worker-profile`}
                className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  badge
                </span>
                <span>Field ID Pass</span>
              </a>
            </nav>
          </div>
        </div>
        <div className="p-gutter-md border-t border-on-umber/10 flex flex-col gap-gutter-sm">
          <div className="px-gutter-sm py-2 rounded bg-umber-hover/70">
            <p className="font-label text-label-sm text-umber-container/70">
              Active Organisation
            </p>
            <p className="font-label text-label-md text-on-umber truncate">
              Sahyadri Rural Trust
            </p>
          </div>
          <a
            href="/"
            className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Switch Role / Sign Out</span>
          </a>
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
              <span className="font-title text-title-md text-on-umber">
                LoveAll Ledger
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                className="p-1.5 rounded text-umber-container hover:bg-umber-hover cursor-pointer"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <nav aria-label="Mobile Field Worker navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a
                href={routes.field.dashboard}
                className="px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Field Dashboard
              </a>
              <a
                href={routes.field.submitActivity}
                className="px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Submit Activity Record
              </a>
              <a
                href={routes.field.submissions}
                aria-current="page"
                className="px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                My Submissions
              </a>
              <a
                href={`${routes.field.dashboard}#worker-profile`}
                className="px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Field ID Pass
              </a>
            </nav>
          </div>
          <div className="p-gutter-md border-t border-on-umber/10">
            <a
              href="/"
              className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 font-label text-label-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                logout
              </span>
              <span>Switch Role / Sign Out</span>
            </a>
          </div>
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-umber hover:bg-surface-container-low cursor-pointer"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                menu
              </span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
              <a
                href={routes.field.dashboard}
                className="text-on-surface-variant hover:text-primary hidden sm:inline"
              >
                Field Worker
              </a>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">
                chevron_right
              </span>
              <span className="font-label text-label-lg text-umber truncate">
                My Submissions
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">
                R
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">
                  Rahul
                </span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">
                  Field Worker
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          {/* Heading + Primary Action */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">
                My Activity Submissions
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Track supervisor verification status, attached evidence counts,
                and revision feedback.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                id="toggle-empty-btn"
                type="button"
                className="px-gutter-md py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber hover:bg-surface-container-low font-label text-label-md transition-colors cursor-pointer"
                onClick={handleToggleEmpty}
              >
                Preview Empty State
              </button>
              <a
                href={routes.field.submitActivity}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add_circle
                </span>
                <span>New Activity Record</span>
              </a>
            </div>
          </div>

            {/* Populated Submissions View */}
            <div id="submissions-content" className="flex flex-col gap-gutter-lg">
              {/* Revision Feedback Callout Card */}
              <ScaleIn duration={400} delay={50}>
              <section
                aria-labelledby="revision-heading"
                className="bg-surface-container-lowest border border-error/30 rounded-md p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
              >
                <div className="flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px] text-error shrink-0 mt-0.5" aria-hidden="true">
                    feedback
                  </span>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id="revision-heading" className="font-title text-title-md text-umber">
                        Revision Requested · ACT-2026-088
                      </h2>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        Supervisor: <strong className="text-umber">Meera Joshi</strong>
                      </span>
                    </div>
                    <blockquote className="font-body text-body-sm text-on-surface-variant italic">
                      "Please attach a clearer attendance roster photo showing the session date and
                      learning centre stamp before we can verify this submission."
                    </blockquote>
                  </div>
                </div>
                <a
                  href={routes.field.submitActivity}
                  className="font-label text-label-md text-primary-hover hover:underline shrink-0 whitespace-nowrap"
                >
                  Re-submit Evidence →
                </a>
              </section>
              </ScaleIn>

              {/* Desktop Submissions Table */}
              <section
                aria-label="Activity submissions table"
                className="hidden md:block bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden"
              >
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface-container-low border-b border-outline-variant">
                    <tr>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Activity ID
                      </th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Programme
                      </th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Activity Title
                      </th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Evidence
                      </th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-gutter-md py-3 font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {submissions.map((s, i) => (
                      <tr
                        key={i}
                        className="animate-slide-up hover:bg-surface-container-low/50 whitespace-nowrap"
                        style={{ animationDelay: `${i * 50}ms` }}>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">
                          {s.id}
                        </td>
                        <td className="px-gutter-md py-3.5 font-body text-body-sm text-on-surface-variant">
                          {s.programme}
                        </td>
                        <td className="px-gutter-md py-3.5 font-title text-title-md text-umber">
                          {s.title}
                        </td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber tabular-nums">
                          {s.evidence}
                        </td>
                        <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {s.date}
                        </td>
                        <td className="px-gutter-md py-3.5">
                          <span
                            className={`px-2.5 py-0.5 rounded-full ${s.statusClass} font-label text-label-sm`}
                          >
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              {/* Mobile Stacked Submission Cards */}
              <section aria-label="Activity submissions list">
                <StaggeredList stagger={70} className="md:hidden flex flex-col gap-gutter-sm">
                  {submissions.map((s, i) => (
                  <article
                    key={i}
                    className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {s.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full ${s.statusClass} font-label text-label-sm`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-umber">{s.title}</p>
                    <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                      <span>
                        {s.programme} · <span className="font-mono tabular-nums">{s.evidence}</span>
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">{s.date}</span>
                    </div>
                  </article>
                ))}
                </StaggeredList>
              </section>
            </div>

          {/* Empty State Option */}
          <section
            id="empty-state"
            hidden={!showingEmpty}
            aria-label="Empty submissions state"
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md"
          >
            <div className="w-14 h-14 rounded-full bg-surface-container-low text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                assignment_add
              </span>
            </div>
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="font-headline text-headline-md text-umber">
                No submissions yet
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Once you record a field activity and attach supporting evidence, your submission and
                supervisor verification status will appear here.
              </p>
            </div>
            <a
              href={routes.field.submitActivity}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add_circle
              </span>
              <span>New Activity Record</span>
            </a>
          </section>
        </main>
      </div>
    </div>
  </SlideUp>
  );
}

export default FieldSubmissionsPage;

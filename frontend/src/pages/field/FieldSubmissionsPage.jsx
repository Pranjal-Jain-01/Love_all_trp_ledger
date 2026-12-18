import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function FieldSubmissionsPage() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const submissions = [
    {
      id: 'ACT-2026-104',
      programme: 'PRG-EDU-02',
      title: 'Solar Science Kit Handover — Velhe ZP School',
      evidence: '3 Files',
      date: '15 Dec 2026',
      status: 'Pending Supervisor',
      statusClass: 'bg-warning-container text-on-warning-container'
    },
    {
      id: 'ACT-2026-098',
      programme: 'PRG-FOD-01',
      title: 'Mid-Day Meal Grain Dispatch — Mulshi Cluster',
      evidence: '2 Files',
      date: '11 Dec 2026',
      status: 'Revision Requested',
      statusClass: 'bg-error-container text-on-error-container',
      highlight: true
    },
    {
      id: 'ACT-2026-092',
      programme: 'PRG-EDU-02',
      title: 'Teacher STEM Orientation Workshop',
      evidence: '4 Files',
      date: '06 Dec 2026',
      status: 'Verified',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  return (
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
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">Field Worker</p>
            <nav aria-label="Field Worker navigation" className="flex flex-col gap-1">
              <a href="/field-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Field Dashboard</span>
              </a>
              <a href="/field-submit-activity" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
                <span>Submit Activity Record</span>
              </a>
              <a href="/field-submissions" aria-current="page" className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">fact_check</span>
                  <span>My Submissions</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm">1</span>
              </a>
            </nav>
          </div>
        </div>
        <div className="p-gutter-md border-t border-on-umber/10 flex flex-col gap-gutter-sm">
          <div className="px-gutter-sm py-2 rounded bg-umber-hover/70">
            <p className="font-label text-label-sm text-umber-container/70">Active Organisation</p>
            <p className="font-label text-label-md text-on-umber truncate">Sahyadri Rural Trust</p>
          </div>
          <a href="/" className="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded text-umber-container/80 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
            <span>Switch Role / Sign Out</span>
          </a>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <div id="mobile-drawer" hidden={!isMobileMenuOpen} className="fixed inset-0 z-40 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
        <div className="fixed inset-0 bg-umber/60" onClick={(e) => e.stopPropagation()} />
        <aside className="relative w-[260px] max-w-[85vw] h-full bg-umber text-on-umber flex flex-col justify-between z-50" onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-col">
            <div className="h-16 px-gutter-md flex items-center justify-between border-b border-on-umber/10">
              <span className="font-title text-title-md text-on-umber">LoveAll Ledger</span>
              <button type="button" aria-label="Close navigation menu" className="p-1.5 rounded text-umber-container hover:bg-umber-hover cursor-pointer" onClick={() => setIsMobileMenuOpen(false)}>
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <nav aria-label="Mobile Field Worker navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a href="/field-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Field Dashboard</a>
              <a href="/field-submit-activity" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Submit Activity Record</a>
              <a href="/field-submissions" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>My Submissions</a>
            </nav>
          </div>
        </aside>
      </div>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button type="button" aria-label="Open navigation menu" className="lg:hidden p-2 -ml-2 rounded-md text-umber hover:bg-surface-container-low cursor-pointer" onClick={() => setIsMobileMenuOpen(true)}>
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
              <a href="/field-dashboard" className="text-on-surface-variant hover:text-primary hidden sm:inline">Field Worker</a>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              <span className="font-label text-label-lg text-umber truncate">My Submissions</span>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">VP</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Vikram Patil</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">Field Worker</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">My Activity Submissions</h1>
              <p className="font-body text-body-md text-on-surface-variant">Track supervisor verification status, attached evidence counts, and revision notes.</p>
            </div>
            <a href="/field-submit-activity" className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm self-start">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_circle</span>
              <span>New Activity Record</span>
            </a>
          </div>

          {/* Submissions Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Activity ID</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Activity Title</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Evidence</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Date</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {submissions.map((s, i) => (
                  <tr key={i} className={s.highlight ? 'bg-error-container/20' : ''}>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-umber">{s.id}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{s.programme}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-umber font-medium">{s.title}</td>
                    <td className="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">{s.evidence}</td>
                    <td className="px-gutter-md py-3.5 font-body text-body-md text-on-surface">{s.date}</td>
                    <td className="px-gutter-md py-3.5"><span className={`px-2.5 py-0.5 rounded-full ${s.statusClass} font-label text-label-sm`}>{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Supervisor Revision Note */}
          <article className="bg-surface-container-lowest border border-error/30 rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <div>
                <span className="font-mono text-mono-sm text-error">ACT-2026-098 · REVISION REQUESTED</span>
                <h2 className="font-title text-title-md text-umber">Supervisor Feedback — Meera Joshi</h2>
              </div>
              <a href="/field-submit-activity" className="font-label text-label-md text-primary hover:underline">Re-submit Evidence →</a>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              "Please upload the signed headmaster receipt for Mulshi Cluster Kitchen #3; the current photo only shows the outer grain sacks without the batch weighbridge slip."
            </p>
          </article>
        </main>
      </div>
    </div>
  );
}

export default FieldSubmissionsPage;
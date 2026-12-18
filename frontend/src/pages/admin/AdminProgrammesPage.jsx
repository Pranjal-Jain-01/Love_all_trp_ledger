import { useState } from 'react';

// Admin Programme Management Page
// NGO Administrator - Programme Management with detail card, table, and create form

export function AdminProgrammesPage() {
  const [showSaved, setShowSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSaved(true);
    // In real app: submit form data
  };

  return (
    <div className="min-h-[1024px] flex bg-surface text-on-surface font-body antialiased">
      {/* Persistent Deep Umber Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] shrink-0 bg-umber text-on-umber flex-col justify-between min-h-[1024px] border-r border-umber-hover">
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
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">NGO Administrator</p>
            <nav aria-label="NGO Administrator navigation" className="flex flex-col gap-1">
              <a href="/admin-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Admin Dashboard</span>
              </a>
              <a href="/admin-org-profile" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">corporate_fare</span>
                <span>Organisation Profile</span>
              </a>
              <a href="/admin-employees" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">group</span>
                <span>Employee Management</span>
              </a>
              <span className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 font-label text-label-md cursor-default">
                <span className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">description</span>
                  <span>Registration Documents</span>
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">2</span>
              </span>
              <a href="/admin-programmes" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">folder_open</span>
                <span>Programme Management</span>
              </a>
              <a href="/admin-assignments" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">assignment_ind</span>
                <span>Employee Assignments</span>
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

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-container-lowest border-b border-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-body-sm min-w-0">
            <a href="/admin-dashboard" className="text-on-surface-variant hover:text-primary hidden sm:inline">NGO Admin</a>
            <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
            <span className="font-label text-label-lg text-umber truncate">Programme Management</span>
          </nav>
          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">SIMULATED DATA</span>
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">PN</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Priya Nair</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">NGO Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Programme Management</h1>
            <p className="font-body text-body-md text-on-surface-variant">Create programmes across the five approved purpose categories and inspect programme details.</p>
          </div>

          {/* Stacked: Programme Detail Card at Top */}
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <div>
                <span className="font-mono text-mono-sm text-primary">PRG-EDU-02 · EDUCATION</span>
                <h3 className="font-title text-title-lg text-umber">Rural STEM Bridge Labs — Programme Detail</h3>
              </div>
              <a href="/admin-assignments" className="font-label text-label-md text-primary hover:underline">Manage Assigned Staff →</a>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Equips 14 district secondary schools with solar-backed science kits, teacher training workshops, and quarterly student learning assessments.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-xs">
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">Start Date</span>
                <p className="font-body text-body-md text-umber">01 Apr 2026</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">End Date</span>
                <p className="font-body text-body-md text-umber">31 Mar 2027</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">Assigned Staff</span>
                <p className="font-body text-body-md text-umber">5 Employees</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-on-surface-variant">Budget (SIMULATED)</span>
                <p className="font-mono text-mono-sm text-umber">INR 18,20,000</p>
              </div>
            </div>
          </article>

          {/* Stacked: Full-Width Programme Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Code</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme Title</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Category</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Approved Budget (SIMULATED)</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                <tr className="bg-primary-container/25">
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">PRG-EDU-02</td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">Rural STEM Bridge Labs</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">EDUCATION</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR 18,20,000</td>
                  <td className="px-gutter-md py-3"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
                </tr>
                <tr>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">PRG-FOD-01</td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">Mid-Day Nutrition Drive</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">FOOD</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR 14,50,000</td>
                  <td className="px-gutter-md py-3"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
                </tr>
                <tr>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">PRG-BIO-04</td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">Western Ghats Reforestation</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">BIO_DIVERSITY</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR 9,80,000</td>
                  <td className="px-gutter-md py-3"><span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">Planned</span></td>
                </tr>
                <tr>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">PRG-OPS-05</td>
                  <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">Core Compliance &amp; Field Ops</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">OPERATIONS</td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR 6,40,000</td>
                  <td className="px-gutter-md py-3"><span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Active</span></td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Stacked: Horizontal Create Programme Form at Bottom */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-umber border-b border-outline-variant pb-gutter-xs">Create Programme</h2>
            <form id="create-prog-form" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Programme Title</span>
                <input
                  type="text"
                  placeholder="e.g. Tribal Primary Health Vans"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Programme Code</span>
                <input
                  type="text"
                  defaultValue="PRG-HLT-09"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Purpose Category</span>
                <select className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                  <option>FOOD</option>
                  <option>EDUCATION</option>
                  <option defaultValue>HEALTHCARE</option>
                  <option>BIO_DIVERSITY</option>
                  <option>OPERATIONS</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-on-surface">Description</span>
                <textarea
                  rows="2"
                  placeholder="Scope, target district, and expected deliverables..."
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Approved Budget (INR · SIMULATED)</span>
                <input
                  type="text"
                  defaultValue="12,50,000"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Start Date</span>
                <input
                  type="date"
                  defaultValue="2027-01-01"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">End Date</span>
                <input
                  type="date"
                  defaultValue="2027-12-31"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Status</span>
                <select className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20">
                  <option>Active</option>
                  <option>Planned</option>
                  <option>On Hold</option>
                </select>
              </label>
              <div className="md:col-span-3 flex justify-end">
                <button type="submit" className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer">
                  Save Programme
                </button>
              </div>
              <p id="prog-saved" role="status" hidden className="md:col-span-3 font-body text-body-sm text-success">Programme PRG-HLT-09 registered (SIMULATED).</p>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminProgrammesPage;
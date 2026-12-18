import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function AdminOrgProfilePage() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [formData, setFormData] = useState({
    displayName: 'Sahyadri Rural Trust',
    officialEmail: 'compliance@sahyadritrust.org.sim',
    phone: '+91 20 0000 0142 (SIMULATED)',
    website: 'https://sahyadritrust.org.sim',
    address: 'Plot 14, Civic Institutional Enclave, Karve Road, Pune, Maharashtra 411004'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  // Certificate readiness data
  const certificateStats = [
    { count: '2', label: 'Verified', className: 'bg-success-container/60 border border-success/20', countColor: 'text-on-success-container', labelColor: 'text-on-success-container' },
    { count: '1', label: 'Pending', className: 'bg-warning-container/70 border border-warning/20', countColor: 'text-on-warning-container', labelColor: 'text-on-warning-container' },
    { count: '1', label: 'Rejected', className: 'bg-error-container/70 border border-error/20', countColor: 'text-on-error-container', labelColor: 'text-on-error-container' },
    { count: '1', label: 'Expired', className: 'bg-surface-container border border-outline-variant', countColor: 'text-on-surface-variant', labelColor: 'text-on-surface-variant' }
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
            <p className="px-gutter-sm pb-gutter-xs font-label text-label-sm text-umber-container/60 uppercase tracking-wider">NGO Administrator</p>
            <nav aria-label="NGO Administrator navigation" className="flex flex-col gap-1">
              <a href="/admin-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">dashboard</span>
                <span>Admin Dashboard</span>
              </a>
              <a href="/admin-org-profile" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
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
              <a href="/admin-programmes" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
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
            <nav aria-label="Mobile NGO Administrator navigation" className="px-gutter-md py-gutter-md flex flex-col gap-1">
              <a href="/admin-dashboard" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Admin Dashboard</a>
              <a href="/admin-org-profile" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Organisation Profile</a>
              <a href="/admin-employees" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Employee Management</a>
              <span className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 font-label text-label-md cursor-default">Registration Documents</span>
              <a href="/admin-programmes" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Programme Management</a>
              <a href="/admin-assignments" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Employee Assignments</a>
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
              <a href="/admin-dashboard" className="text-on-surface-variant hover:text-primary hidden sm:inline">NGO Admin</a>
              <span className="material-symbols-outlined text-[16px] text-outline hidden sm:inline" aria-hidden="true">chevron_right</span>
              <span className="font-label text-label-lg text-umber truncate">Organisation Profile</span>
            </nav>
          </div>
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-umber">Organisation Profile</h1>
              <p className="font-body text-body-md text-on-surface-variant">Manage authorised contact information and review locked legal registration details.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md self-start">Pending ASIP Verification</span>
          </div>

          <div id="profile-saved" role="status" hidden={!showSaved} className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container">
            <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
            <p className="font-body text-body-sm">Authorised contact details updated (SIMULATED). Legal registration fields require ASIP compliance review to modify.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
            {/* Left Main Form (2 cols) */}
            <form id="org-profile-form" onSubmit={handleSubmit} className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
              <section className="flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-md text-umber border-b border-outline-variant pb-gutter-xs">Legal Registration (Locked After Submission)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">Legal Organisation Name</span>
                    <input type="text" readOnly value="Sahyadri Rural Development Trust (SIMULATED)" className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface-variant cursor-not-allowed" />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">Statutory Registration Number</span>
                    <input type="text" readOnly value="REG-SIM-2019-88412" className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface-variant cursor-not-allowed" />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">Organisation Type</span>
                    <input type="text" readOnly value="Implementing Partner NGO" className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface-variant cursor-not-allowed" />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-on-surface-variant">Legal Form</span>
                    <input type="text" readOnly value="Public Charitable Trust" className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface-variant cursor-not-allowed" />
                  </label>
                </div>
              </section>

              <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-outline-variant">
                <h2 className="font-title text-title-md text-umber">Authorised Contact &amp; Address</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Display Name</span>
                    <input
                      type="text"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Official Email</span>
                    <input
                      type="email"
                      name="officialEmail"
                      value={formData.officialEmail}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Phone</span>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Website</span>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs md:col-span-2">
                    <span className="font-label text-label-lg text-on-surface">Address</span>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                </div>
              </section>

              <div className="pt-gutter-md border-t border-outline-variant flex justify-end gap-gutter-sm">
                <button
                  type="submit"
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span>Save Authorised Updates</span>
                </button>
              </div>
            </form>

            {/* Right Summary Column */}
            <aside className="flex flex-col gap-gutter-md">
              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                  <h2 className="font-title text-title-md text-umber">ASIP Verification Summary</h2>
                  <span className="font-mono text-mono-sm text-primary">ASIP-NGO-042</span>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/60">
                    <span className="font-body text-body-sm text-on-surface-variant">Organisation Status</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">Pending Verification</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-outline-variant/60">
                    <span className="font-body text-body-sm text-on-surface-variant">Primary Compliance Officer</span>
                    <span className="font-label text-label-md text-umber">Priya Nair</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="font-body text-body-sm text-on-surface-variant">Last Profile Audit</span>
                    <span className="font-mono text-mono-sm text-on-surface">14 Dec 2026</span>
                  </div>
                </div>
              </section>

              <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-md text-umber border-b border-outline-variant pb-gutter-xs">Certificate Readiness</h2>
                <p className="font-body text-body-sm text-on-surface-variant">2 Verified · 1 Pending · 1 Rejected · 1 Expired</p>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  {certificateStats.map((stat, i) => (
                    <div key={i} className={`p-gutter-sm rounded ${stat.className}`}>
                      <p className={`font-headline text-title-lg ${stat.countColor}`}>{stat.count}</p>
                      <p className={`font-label text-label-sm ${stat.labelColor}`}>{stat.label}</p>
                    </div>
                  ))}
                </div>
                <a href="/admin-documents" className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-md border border-outline-variant bg-surface-container-low text-umber font-label text-label-md hover:bg-surface-container transition-colors">
                  <span>Review Statutory Certificates</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </a>
              </section>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminOrgProfilePage;
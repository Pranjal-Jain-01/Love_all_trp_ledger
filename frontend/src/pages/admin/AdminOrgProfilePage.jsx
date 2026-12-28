import { useState } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, ScaleIn } from '../../components/animations';

export function AdminOrgProfilePage() {
  const [showSaved, setShowSaved] = useState(false);
  const [formData, setFormData] = useState({
    displayName: 'Sahyadri Rural Trust',
    officialEmail: 'compliance@sahyadritrust.org.sim',
    phone: '+91 20 0000 0142 (SIMULATED)',
    website: 'https://sahyadritrust.org.sim',
    address: 'Plot 14, Civic Institutional Enclave, Karve Road, Pune, Maharashtra 411004'
  });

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

  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Organisation Profile' },
  ];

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
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-org-profile"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
      <StaggeredList stagger={90}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Organisation Profile</h1>
          <p className="font-body text-body-md text-on-surface-variant">Manage authorised contact information and review locked legal registration details.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md self-start">Pending ASIP Verification</span>
      </div>
      </StaggeredList>

      {showSaved && (
        <ScaleIn duration={300} delay={50}>
          <div id="profile-saved" role="status" hidden={!showSaved} className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container">
            <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
            <p className="font-body text-body-sm">Authorised contact details updated (SIMULATED). Legal registration fields require ASIP compliance review to modify.</p>
        </div>
        </ScaleIn>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-start">
        <StaggeredList stagger={90}>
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
                <div key={i} className={`p-gutter-sm rounded animate-slide-up ${stat.className}`} style={{ animationDelay: `${i * 60}ms` }}>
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
        </StaggeredList>
      </div>
    </PageLayout>
  );
}

export default AdminOrgProfilePage;
import { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { apiClient } from '../../services/api';
import DataError from '../../components/common/DataError';
import { SlideUp, StaggeredList, ScaleIn } from '../../components/animations';

export function FieldSubmitActivityPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [formData, setFormData] = useState({
    programme: '',
    activityType: 'monitoring',
    activityDate: '2026-12-16',
    activityTitle: '',
    location: 'Bhor Taluka, Pune District',
    gpsCoordinates: '18.14°N, 73.84°E',
    durationHours: 4,
    beneficiaries: 64,
    expense: '18,400',
    materialsUsed: '',
    fieldSummary: '',
  });

  // Backend data: available programmes for the dropdown.
  const {
    data: programmesData,
    loading: programmesLoading,
    error: programmesError,
    refetch: refetchProgrammes,
  } = useApi(() => apiClient.get('/programmes'), []);

  const programmes = (programmesData?.data ?? []).map((p) => ({
    value: p.id || p.name || '',
    label: p.name || p.title || 'Unnamed Programme',
  }));

  const ACTIVITY_TYPES = [
    { value: 'monitoring', label: 'Monitoring Visit' },
    { value: 'distribution', label: 'Kit / Resource Distribution' },
    { value: 'training', label: 'Training Session' },
    { value: 'survey', label: 'Household Survey' },
    { value: 'meeting', label: 'Community Meeting' },
    { value: 'other', label: 'Other Activity' },
  ];

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 3000);
  };

  // Mock evidence files (attachment UI only; not part of the submission payload).
  const evidenceFiles = [
    {
      name: 'bhor_kit_handover_sim.jpg',
      location: '18.14°N, 73.84°E · 16 Dec 2026',
      status: 'Attached',
      statusClass: 'bg-success-container text-on-success-container'
    },
    {
      name: 'attendance_signed_sim.pdf',
      location: '2.4 MB · 64 student signatures',
      status: 'Attached',
      statusClass: 'bg-success-container text-on-success-container'
    }
  ];

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface text-on-surface font-body antialiased">
      {/* Persistent Deep Umber Sidebar */}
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
              <a href="/field-submit-activity" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
                <span>Submit Activity Record</span>
              </a>
              <a href="/field-submissions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">add_task</span>
                <span>My Submission</span>
              </a>
              
              <a href="/field-submissions" className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover hover:text-on-umber font-label text-label-md transition-colors">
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
              <a href="/field-submit-activity" aria-current="page" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded bg-primary text-on-primary font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>Submit Activity Record</a>
              <a href="/field-submissions" className="flex items-center gap-gutter-sm px-gutter-sm py-2.5 rounded text-umber-container/85 hover:bg-umber-hover font-label text-label-md" onClick={() => setIsMobileMenuOpen(false)}>My Submissions</a>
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
              <span className="font-label text-label-lg text-umber truncate">Submit Activity Record</span>
            </nav>
          </div>
          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-outline-variant">
              <div className="w-8 h-8 rounded-full bg-umber text-on-umber flex items-center justify-center font-label text-label-md shrink-0">VP</div>
              <div className="hidden sm:flex flex-col">
                <span className="font-label text-label-md text-umber leading-tight">Vikram Patil</span>
                <span className="font-body text-body-sm text-on-surface-variant leading-tight">Field Worker</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-5xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div>
            <h1 className="font-headline text-headline-lg text-umber">Submit Activity Record</h1>
            <p className="font-body text-body-md text-on-surface-variant">Record completed programme fieldwork and attach supporting receipts, photos, or attendance logs.</p>
          </div>

          <ScaleIn duration={400} delay={50}>
            <div id="activity-saved" role="status" hidden={!showSaved} className="flex items-center gap-gutter-sm p-gutter-md rounded-md bg-success-container border border-success/25 text-on-success-container">
              <span className="material-symbols-outlined text-[20px] text-success" aria-hidden="true">check_circle</span>
              <p className="font-body text-body-sm">Activity record submitted to Supervisor queue.</p>
            </div>
          </ScaleIn>

          {programmesError ? (
            <DataError onRetry={refetchProgrammes} />
          ) : programmesLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
              <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">hourglass_empty</span>
              <p className="font-body text-body-md text-on-surface-variant">Loading Programmes…</p>
            </div>
          ) : (
            <ScaleIn duration={400} delay={50}>
              <form id="activity-form" onSubmit={handleSubmit} className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Assigned Programme</span>
                  <select
                    name="programme"
                    value={formData.programme}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  >
                    <option value="">Select a programme</option>
                    {programmes.map((p, i) => (
                      <option key={i} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Activity Date</span>
                  <input
                    type="date"
                    name="activityDate"
                    value={formData.activityDate}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Activity Type</span>
                  <select
                    name="activityType"
                    value={formData.activityType}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  >
                    {ACTIVITY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Activity Title</span>
                  <input
                    type="text"
                    name="activityTitle"
                    placeholder="e.g. Science Kit Delivery & Lab Setup — Bhor High School"
                    value={formData.activityTitle}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">District / Village Location</span>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">GPS Coordinates</span>
                  <input
                    type="text"
                    name="gpsCoordinates"
                    value={formData.gpsCoordinates}
                    onChange={handleChange}
                    placeholder="e.g. 18.14°N, 73.84°E"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Beneficiaries</span>
                    <input
                      type="number"
                      name="beneficiaries"
                      value={formData.beneficiaries}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Duration (Hours)</span>
                    <input
                      type="number"
                      name="durationHours"
                      value={formData.durationHours}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Expense (INR)</span>
                    <input
                      type="text"
                      name="expense"
                      value={formData.expense}
                      onChange={handleChange}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Materials / Resources Used</span>
                  <input
                    type="text"
                    name="materialsUsed"
                    value={formData.materialsUsed}
                    onChange={handleChange}
                    placeholder="e.g. Science kits, attendance register, attendance sheets, first-aid kit"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Field Summary &amp; Notes</span>
                  <textarea
                    name="fieldSummary"
                    rows={3}
                    placeholder="Describe items distributed, session outcomes, and any field observations..."
                    value={formData.fieldSummary}
                    onChange={handleChange}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  />
                </label>
              </div>

              {/* Supporting Evidence Section */}
              <section className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-title text-title-md text-umber">Supporting Evidence Attachments</h2>
                  <span className="font-label text-label-sm text-on-surface-variant">Evidence Queue</span>
                </div>
                <div className="border-2 border-dashed border-outline-variant rounded-md p-gutter-lg bg-surface-container-low flex flex-col items-center text-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">cloud_upload</span>
                  <p className="font-label text-label-md text-umber">Attach field photos, signed attendance sheets, or vendor receipts</p>
                  <p className="font-body text-body-sm text-on-surface-variant">PDF, JPG, or PNG · Max 10 MB per file</p>
                </div>
                <StaggeredList stagger={70} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {evidenceFiles.map((file, i) => (
                    <div key={i} className="p-gutter-sm rounded border border-outline-variant bg-surface-container-low flex items-center justify-between gap-gutter-sm">
                      <div className="min-w-0">
                        <p className="font-mono text-mono-sm text-umber truncate">{file.name}</p>
                        <p className="font-body text-body-sm text-on-surface-variant">{file.location}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full ${file.statusClass} font-label text-label-sm shrink-0`}>{file.status}</span>
                    </div>
                  ))}
                </StaggeredList>
              </section>

              <div className="pt-gutter-md border-t border-outline-variant flex justify-end gap-gutter-sm">
                <button
                  type="submit"
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  <span>Submit for Supervisor Verification</span>
                </button>
              </div>
            </form>
            </ScaleIn>
          )}
        </main>
      </div>
      </div>
    </SlideUp>
  );
}

export default FieldSubmitActivityPage;

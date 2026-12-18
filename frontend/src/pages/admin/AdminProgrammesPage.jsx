import { useState, useEffect } from 'react';

const API_BASE = '/api/programmes'; // Update to match your backend route

const INITIAL_FORM = {
  title: '',
  code: 'PRG-HLT-09',
  category: 'HEALTHCARE',
  description: '',
  budget: '1250000',
  startDate: '2027-01-01',
  endDate: '2027-12-31',
  status: 'Active',
};

// Helper to format numbers as INR (e.g., 1820000 -> "18,20,000")
const formatINR = (val) => {
  const num = Number(String(val).replace(/,/g, ''));
  return Number.isNaN(num) ? val : num.toLocaleString('en-IN');
};

export function AdminProgrammesPage() {
  const [programmes, setProgrammes] = useState([]);
  const [selectedProgramme, setSelectedProgramme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [savedCode, setSavedCode] = useState('');
  const [saveError, setSaveError] = useState('');

  // 1. Load programmes from backend on mount
  useEffect(() => {
    const fetchProgrammes = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(API_BASE, { credentials: 'same-origin' });
        if (!res.ok) throw new Error(`Failed to load programmes (${res.status})`);
        const data = await res.json();

        setProgrammes(data);
        if (data.length > 0) setSelectedProgramme(data[0]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProgrammes();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 2. Submit new programme to backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    setSavedCode('');

    const payload = {
      ...formData,
      budget: Number(String(formData.budget).replace(/,/g, '')),
    };

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Request failed (${res.status})`);
      }

      const created = await res.json();

      // Update table and detail card immediately
      setProgrammes((prev) => [created, ...prev]);
      setSelectedProgramme(created);
      setSavedCode(created.code || formData.code);
      setFormData(INITIAL_FORM);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setSavedCode('');
    setSaveError('');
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

          {error && (
            <div className="p-gutter-md rounded-md bg-error-container text-on-error-container font-body text-body-md">
              {error}
            </div>
          )}

          {/* Stacked: Dynamic Programme Detail Card */}
          {selectedProgramme && (
            <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                <div>
                  <span className="font-mono text-mono-sm text-primary">
                    {selectedProgramme.code} · {selectedProgramme.category}
                  </span>
                  <h3 className="font-title text-title-lg text-umber">
                    {selectedProgramme.title} — Programme Detail
                  </h3>
                </div>
                <a href="/admin-assignments" className="font-label text-label-md text-primary hover:underline">
                  Manage Assigned Staff →
                </a>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                {selectedProgramme.description || 'No description provided.'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-xs">
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Start Date</span>
                  <p className="font-body text-body-md text-umber">{selectedProgramme.startDate}</p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">End Date</span>
                  <p className="font-body text-body-md text-umber">{selectedProgramme.endDate}</p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Assigned Staff</span>
                  <p className="font-body text-body-md text-umber">{selectedProgramme.assignedStaffCount ?? 0} Employees</p>
                </div>
                <div>
                  <span className="font-label text-label-sm text-on-surface-variant">Budget</span>
                  <p className="font-mono text-mono-sm text-umber">INR {formatINR(selectedProgramme.budget)}</p>
                </div>
              </div>
            </article>
          )}

          {/* Stacked: Full-Width Dynamic Programme Table */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Code</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme Title</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Category</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Approved Budget</th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-gutter-md py-6 text-center text-on-surface-variant font-body text-body-md">
                      Loading programmes...
                    </td>
                  </tr>
                ) : programmes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-gutter-md py-6 text-center text-on-surface-variant font-body text-body-md">
                      No programmes found. Create one below.
                    </td>
                  </tr>
                ) : (
                  programmes.map((prog) => {
                    const isSelected = selectedProgramme?.code === prog.code;
                    return (
                      <tr
                        key={prog.id ?? prog.code}
                        onClick={() => setSelectedProgramme(prog)}
                        className={`cursor-pointer transition-colors hover:bg-primary-container/15 ${
                          isSelected ? 'bg-primary-container/25' : ''
                        }`}
                      >
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">{prog.code}</td>
                        <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">{prog.title}</td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant">{prog.category}</td>
                        <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR {formatINR(prog.budget)}</td>
                        <td className="px-gutter-md py-3">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              prog.status === 'Active'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {prog.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </section>

          {/* Stacked: Create Programme Form */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-umber border-b border-outline-variant pb-gutter-xs">Create Programme</h2>
            <form id="create-prog-form" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end" onSubmit={handleSubmit}>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Programme Title</span>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Tribal Primary Health Vans"
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Programme Code</span>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Purpose Category</span>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                >
                  <option value="FOOD">FOOD</option>
                  <option value="EDUCATION">EDUCATION</option>
                  <option value="HEALTHCARE">HEALTHCARE</option>
                  <option value="BIO_DIVERSITY">BIO_DIVERSITY</option>
                  <option value="OPERATIONS">OPERATIONS</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="font-label text-label-md text-on-surface">Description</span>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Scope, target district, and expected deliverables..."
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Approved Budget (INR)</span>
                <input
                  type="text"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Start Date</span>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">End Date</span>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-on-surface">Status</span>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                >
                  <option value="Active">Active</option>
                  <option value="Planned">Planned</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </label>
              <div className="md:col-span-3 flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Programme'}
                </button>
              </div>
              {savedCode && (
                <p role="status" className="md:col-span-3 font-body text-body-sm text-success">
                  Programme {savedCode} saved successfully.
                </p>
              )}
              {saveError && (
                <p role="alert" className="md:col-span-3 font-body text-body-sm text-error">
                  Error: {saveError}
                </p>
              )}
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}

export default AdminProgrammesPage;
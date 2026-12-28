import { useState, useEffect } from 'react';
import { programmeService } from '../../services/programme/programme.service';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, ScaleIn } from '../../components/animations';

const INITIAL_FORM = {
  name: '',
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

// Helper to format date for display
const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Helper to normalize status for display
const getStatusClass = (status) => {
  const normalized = String(status).toLowerCase();
  return normalized === 'active'
    ? 'bg-success-container text-on-success-container'
    : 'bg-warning-container text-on-warning-container';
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

  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/admin-activities', label: 'Activities', icon: 'fact_check' },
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
    { label: 'Programme Management' },
  ];

  // 1. Load programmes from backend on mount
  useEffect(() => {
    const fetchProgrammes = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await programmeService.list();

        // API returns { success: true, data: [...], pagination: {...} }
        const programmesData = response.data || [];
        setProgrammes(programmesData);
        if (programmesData.length > 0) setSelectedProgramme(programmesData[0]);
      } catch (err) {
        setError(err.message || 'Failed to load programmes');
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

    // Only send fields that the backend accepts
    const payload = {
      name: formData.name,
      description: formData.description,
      budget: Number(String(formData.budget).replace(/,/g, '')),
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
    };

    try {
      const created = await programmeService.create(payload);

      // Update table and detail card immediately
      setProgrammes((prev) => [created, ...prev]);
      setSelectedProgramme(created);
      setSavedCode(created.id?.substring(0, 8) || 'new');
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
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-programmes"
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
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
        <ScaleIn duration={400} delay={50}>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <div>
              <span className="font-mono text-mono-sm text-primary">
                {selectedProgramme.id.substring(0, 8)}
              </span>
              <h3 className="font-title text-title-lg text-umber">
                {selectedProgramme.name} — Programme Detail
              </h3>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <a
                href={`/admin-assignments?programme=${encodeURIComponent(selectedProgramme.id)}`}
                className="font-label text-label-md text-primary hover:underline"
              >
                Assign Field Workers →
              </a>
              <a
                href={`/admin-programmes/${selectedProgramme.id}/edit`}
                className="font-label text-label-md text-primary hover:underline ml-2"
              >
                Edit Programme →
              </a>
            </div>
          </div>
          <p className="font-body text-body-md text-on-surface-variant">
            {selectedProgramme.description || 'No description provided.'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md pt-gutter-xs">
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Start Date</span>
              <p className="font-body text-body-md text-umber">{formatDate(selectedProgramme.startDate)}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">End Date</span>
              <p className="font-body text-body-md text-umber">{formatDate(selectedProgramme.endDate)}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Status</span>
              <p className="font-body text-body-md text-umber">{selectedProgramme.status}</p>
            </div>
            <div>
              <span className="font-label text-label-sm text-on-surface-variant">Budget</span>
              <p className="font-mono text-mono-sm text-umber">INR {formatINR(selectedProgramme.budget)}</p>
            </div>
          </div>
        </article>
        </ScaleIn>
      )}

      {/* Stacked: Full-Width Dynamic Programme Table */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">ID</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Programme Name</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Status</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Approved Budget</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Period</th>
              <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-gutter-md py-6 text-center text-on-surface-variant font-body text-body-md">
                  Loading programmes...
                </td>
              </tr>
            ) : programmes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-gutter-md py-6 text-center text-on-surface-variant font-body text-body-md">
                  No programmes found. Create one below.
                </td>
              </tr>
            ) : (
              programmes.map((prog, i) => {
                const isSelected = selectedProgramme?.id === prog.id;
                const shortId = prog.id.substring(0, 8);
                const period = prog.startDate && prog.endDate
                  ? `${formatDate(prog.startDate)} - ${formatDate(prog.endDate)}`
                  : 'Not set';
                return (
                  <tr
                    key={prog.id}
                    onClick={() => setSelectedProgramme(prog)}
                    className={`cursor-pointer transition-colors hover:bg-primary-container/15 ${
                      isSelected ? 'bg-primary-container/25' : ''
                    }`} animate-slide-up
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber">{shortId}</td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-umber font-medium">{prog.name}</td>
                    <td className="px-gutter-md py-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${getStatusClass(prog.status)}`}>
                        {prog.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-umber tabular-nums">INR {formatINR(prog.budget)}</td>
                    <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface-variant">{period}</td>
                    <td className="px-gutter-md py-3 text-right">
                      <a
                        href={`/admin-programmes/${prog.id}/edit`}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Edit
                      </a>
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
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-on-surface">Programme Name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Tribal Primary Health Vans"
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              required
            />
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
    </PageLayout>
  );
}

export default AdminProgrammesPage;
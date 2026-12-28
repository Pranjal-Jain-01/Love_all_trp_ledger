import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { programmeService } from '../../services/programme/programme.service';
import { PageLayout } from '../../components/layout/PageLayout';
import { Skeleton, ScaleIn } from '../../components/animations';

/**
 * AdminProgrammeFormPage - Create or Edit a Programme
 * Supports both /admin-programmes/create (create mode) and
 * /admin-programmes/:id/edit (edit mode).
 * All data is SIMULATED — no real donor/beneficiary/personal data exposed.
 */

const INITIAL_FORM = {
  name: '',
  description: '',
  category: 'EDUCATION',
  budget: '1250000',
  startDate: '',
  endDate: '',
  status: 'Active',
};

const CATEGORIES = [
  { value: 'EDUCATION', label: 'Education' },
  { value: 'FOOD', label: 'Food & Nutrition' },
  { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'BIO_DIVERSITY', label: 'Biodiversity' },
  { value: 'OPERATIONS', label: 'Operations' },
];

const STATUSES = ['Active', 'Planned', 'On Hold', 'Completed', 'Cancelled'];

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

export function AdminProgrammeFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const modeLabel = isEditMode ? 'Edit Programme' : 'Create Programme';
  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Programmes', href: '/admin-programmes' },
    { label: modeLabel },
  ];

  const activeRoute = isEditMode ? `/admin-programmes/${id}/edit` : '/admin-programmes/create';

  // Load existing programme for edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchProgramme = async () => {
        setLoading(true);
        setError('');
        try {
          const response = await programmeService.getById(id);
          const prog = response.data || response;
          setFormData({
            name: prog.name || '',
            description: prog.description || '',
            category: prog.category || 'EDUCATION',
            budget: prog.budget ? String(prog.budget) : '',
            startDate: prog.startDate || '',
            endDate: prog.endDate || '',
            status: prog.status || 'Active',
          });
        } catch (err) {
          setError(err.message || 'Failed to load programme');
        } finally {
          setLoading(false);
        }
      };
      fetchProgramme();
    }
  }, [id, isEditMode]);

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const budgetNum = Number(String(formData.budget).replace(/,/g, ''));
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      budget: budgetNum,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
    };

    try {
      if (isEditMode) {
        await programmeService.update(id, payload);
        setSuccess(`Programme "${formData.name}" updated successfully.`);
      } else {
        const created = await programmeService.create(payload);
        setSuccess(`Programme "${formData.name}" created successfully.`);
      }

      // Navigate back to programmes list after a short delay so the user can read the success message
      setTimeout(() => {
        navigate('/admin-programmes');
      }, 1500);
    } catch (err) {
      setError(err.message || (isEditMode ? 'Failed to update programme' : 'Failed to create programme'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    navigate('/admin-programmes');
  };

  if (loading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute={activeRoute}
        organisation={{ name: 'Sahyadri Rural Trust' }}
        sidebarTitle="Admin Workspace"
        breadcrumbs={breadcrumbs}
        user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
      >
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col items-center justify-center min-h-[200px]">
            <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
            <p className="font-body text-body-md text-on-surface-variant">Loading programme...</p>
          </div>
        </main>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute={activeRoute}
      organisation={{ name: 'Sahyadri Rural Trust' }}
      sidebarTitle="Admin Workspace"
      breadcrumbs={breadcrumbs}
      user={{ name: 'Priya Nair', role: 'Platform Admin', initials: 'PN' }}
    >
      <div>
        <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-xs">
          <h1 className="font-headline text-headline-lg text-umber">{modeLabel}</h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
            SIMULATED DATA
          </span>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          {isEditMode
            ? 'Update programme details. Changes apply to all linked field activities and assignments.'
            : 'Create a new programme across the five approved purpose categories.'}
        </p>
      </div>

      {error && (
        <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container text-on-error-container font-body text-body-md">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-gutter-md p-gutter-md rounded-md bg-success-container text-on-success-container font-body text-body-md">
          {success}
        </div>
      )}

      {/* Programme Form */}
      <ScaleIn duration={400} delay={50}>
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg text-umber border-b border-outline-variant pb-gutter-xs">
          {modeLabel}
        </h2>
        <form id="programme-form" className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-on-surface">Programme Name <span className="text-primary">*</span></span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange('name')}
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
              onChange={handleChange('description')}
              rows="2"
              placeholder="Scope, target district, and expected deliverables..."
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="font-label text-label-md text-on-surface">Purpose Category <span className="text-primary">*</span></span>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange('category')}
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Approved Budget (INR) <span className="text-primary">*</span></span>
            <input
              type="text"
              name="budget"
              value={formData.budget}
              onChange={handleChange('budget')}
              placeholder="e.g. 18,20,000"
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Start Date <span className="text-primary">*</span></span>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange('startDate')}
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">End Date <span className="text-primary">*</span></span>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange('endDate')}
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-on-surface">Status</span>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange('status')}
              className="w-full px-gutter-sm py-2 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <div className="md:col-span-3 flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            {isEditMode ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-surface-container border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
              >
                Reset
              </button>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEditMode ? 'Update Programme' : 'Save Programme'}
            </button>
          </div>
          {success && (
            <p role="status" className="md:col-span-3 font-body text-body-sm text-success mt-gutter-xs">
              {success}
            </p>
          )}
        </form>
      </section>
      </ScaleIn>
    </PageLayout>
  );
}

export default AdminProgrammeFormPage;

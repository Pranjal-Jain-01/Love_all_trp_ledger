// Activity Log Page
// Mirrors backend activity log route

import { useState, useRef } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { activityService } from '../../services';

export function ActivityLogPage() {
  const { currentOrganisation } = useOrganisationContext();
  const [formData, setFormData] = useState({
    type: 'create',
    description: '',
    entityType: '',
    entityId: '',
    metadata: {},
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submissionLock = useRef(false);

  const typeLabels = {
    login: 'Login',
    logout: 'Logout',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
    view: 'View',
    download: 'Download',
    upload: 'Upload',
    share: 'Share',
    approve: 'Approve',
    reject: 'Reject',
    submit: 'Submit',
    assign: 'Assign',
    unassign: 'Unassign',
    verify: 'Verify',
    process: 'Process',
    export: 'Export',
    import: 'Import',
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      type: [required],
      description: [required],
      entityType: [required],
      entityId: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    if (submissionLock.current) return;
    submissionLock.current = true;
    try {
      await activityService.create({ ...formData, organisationId: currentOrganisation.id });
      // Only reset the form after the server confirms the activity was logged.
      setFormData({
        type: 'create',
        description: '',
        entityType: '',
        entityId: '',
        metadata: {},
      });
    } catch (err) {
      setError(err.message || 'Failed to log activity');
      // Preserve form input after failure — do not reset.
    } finally {
      submissionLock.current = false;
      setLoading(false);
    }
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150 ${errors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant'}`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <Link
              to={routes.activity.list}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Log Activity</h1>
          </div>

          {error && (
            <ScaleIn duration={400} delay={50}>
              <div className="bg-error-container border border-error/30 rounded-md p-gutter-md mb-gutter-md text-on-error-container" role="alert" aria-live="polite">
                <span className="material-symbols-outlined text-[24px] text-error mb-gutter-xs inline-block" aria-hidden="true">error</span>
                <p className="font-body text-body-sm">{error}</p>
              </div>
            </ScaleIn>
          )}

          <ScaleIn duration={400} delay={50}>
            <form onSubmit={handleSubmit} className="p-gutter-lg space-y-gutter-lg">
              <div className="form-group">
                <label htmlFor="type" className="block mb-gutter-xs font-label text-label-md text-umber">Activity Type *</label>
                <select
                  id="type"
                  name="type"
                  className={inputClasses('type')}
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {errors.type && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.type}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  className={inputClasses('description')}
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe the activity"
                  required
                />
                {errors.description && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.description}</span>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="form-group">
                  <label htmlFor="entityType" className="block mb-gutter-xs font-label text-label-md text-umber">Entity Type *</label>
                  <input
                    type="text"
                    id="entityType"
                    name="entityType"
                    className={inputClasses('entityType')}
                    placeholder="e.g., document, contribution"
                    value={formData.entityType}
                    onChange={handleChange}
                    required
                  />
                  {errors.entityType && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.entityType}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="entityId" className="block mb-gutter-xs font-label text-label-md text-umber">Entity ID *</label>
                  <input
                    type="text"
                    id="entityId"
                    name="entityId"
                    className={inputClasses('entityId')}
                    placeholder="e.g., 123"
                    value={formData.entityId}
                    onChange={handleChange}
                    required
                  />
                  {errors.entityId && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.entityId}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="metadata" className="block mb-gutter-xs font-label text-label-md text-umber">Metadata (JSON)</label>
                <textarea
                  id="metadata"
                  name="metadata"
                  className={`${inputClasses('metadata')} font-mono text-[0.875rem]`}
                  value={JSON.stringify(formData.metadata, null, 2)}
                  onChange={e => {
                    try {
                      setFormData(prev => ({ ...prev, metadata: JSON.parse(e.target.value) }));
                    } catch {}
                  }}
                  rows={4}
                  placeholder='{"key": "value"}'
                />
              </div>

              <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant/60">
                <Link
                  to={routes.activity.list}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {loading ? 'Logging...' : 'Log Activity'}
                </button>
              </div>
            </form>
          </ScaleIn>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-3xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ActivityLogPage;

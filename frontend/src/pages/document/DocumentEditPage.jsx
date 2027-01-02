// Document Edit Page
// Mirrors backend document edit route

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useApi } from '../../hooks/useApi';
import apiClient from '../../services/api';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { SlideUp, ScaleIn } from '../../components/animations';
import { FormSkeleton } from '@/components/skeletons';

export function DocumentEditPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, loading, error: apiError, refetch } = useApi(
    async () => {
      if (!id) return null;
      const response = await apiClient.get(`/documents/${id}`);
      return response.data || response;
    },
    [id]
  );

  const doc = data;

  useEffect(() => {
    if (doc) {
      setFormData({ name: doc.name || '', description: doc.description || '' });
    }
  }, [doc]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      name: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      await apiClient.put(`/documents/${id}`, formData);
      navigate(routes.document.detail(id));
    } catch (err) {
      setError(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <FormSkeleton />;
  if (apiError) return <DataError onRetry={refetch} />;
  if (!doc) return (
    <div className="min-h-screen bg-surface flex items-center justify-center py-gutter-xl px-gutter-md">
      <div className="font-body text-body-sm text-error">Document not found</div>
    </div>
  );

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60
     ${errors[errorKey] ? 'border-error/70 focus:border-error' : 'border-outline-variant focus:border-primary'}
     focus:outline-none focus-visible:ring-2 focus-visible:ring-${errors[errorKey] ? 'error/30' : 'primary/20'}
     disabled:bg-surface-container-low disabled:text-on-surface-variant/60 disabled:cursor-not-allowed
     transition-colors duration-150`;

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.document.detail(id)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Edit Document</h1>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {error && (
              <div className="mb-gutter-lg rounded-md bg-error-container border border-error/30 p-gutter-md text-on-error-container" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-gutter-lg">
              <ScaleIn duration={400} delay={100}>
                <div className="form-group">
                  <label htmlFor="name" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Document Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClasses('name')}
                    placeholder="Enter document name"
                    disabled={loading}
                  />
                  {errors.name && (
                    <span className="mt-gutter-xs block font-body text-xs text-error">{errors.name}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Optional description"
                    disabled={loading}
                    className={inputClasses('description')}
                  />
                </div>
              </ScaleIn>

              <div className="flex gap-gutter-sm pt-gutter-md">
                <Link
                  to={routes.document.detail(id)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  disabled={saving}
                >
                  {saving ? 'Updating...' : 'Update Document'}
                </button>
              </div>
            </form>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-md mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default DocumentEditPage;

// Organisation Create/Edit Page
// Mirrors backend organisation create/edit routes

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, maxLength, url } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';

export function OrganisationFormPage() {
  const { id } = useParams();
  const { createOrganisation, updateOrganisation, loading: ctxLoading } = useOrganisationContext();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    address: '',
    phone: '',
    email: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      // Load organisation data
      // This would fetch from API
    }
  }, [isEdit, id]);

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
      name: [required, maxLength(100)],
      description: [maxLength(500)],
      website: [url],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await updateOrganisation(id, formData);
      } else {
        await createOrganisation(formData);
      }
      navigate(routes.organisation.list);
    } catch (err) {
      setError(err.message || (isEdit ? 'Update failed' : 'Creation failed'));
    } finally {
      setLoading(false);
    }
  };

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
                  to={routes.organisation.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{isEdit ? 'Edit Organisation' : 'Create Organisation'}</h1>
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
                    Organisation Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClasses('name')}
                    placeholder="Enter organisation name"
                    disabled={loading || ctxLoading}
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
                    className={inputClasses('description')}
                    placeholder="Describe your organisation"
                    rows={4}
                    disabled={loading || ctxLoading}
                  />
                  {errors.description && (
                    <span className="mt-gutter-xs block font-body text-xs text-error">{errors.description}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="website" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Website
                  </label>
                  <input
                    type="url"
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    className={inputClasses('website')}
                    placeholder="https://example.com"
                    disabled={loading || ctxLoading}
                  />
                  {errors.website && (
                    <span className="mt-gutter-xs block font-body text-xs text-error">{errors.website}</span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                  <div className="form-group">
                    <label htmlFor="address" className="block mb-gutter-xs font-label text-label-md text-umber">
                      Address
                    </label>
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className={inputClasses('address')}
                      placeholder="123 Main St, City, Country"
                      disabled={loading || ctxLoading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phone" className="block mb-gutter-xs font-label text-label-md text-umber">
                      Phone
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className={inputClasses('phone')}
                      placeholder="+1 (555) 123-4567"
                      disabled={loading || ctxLoading}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="block mb-gutter-xs font-label text-label-md text-umber">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClasses('email')}
                    placeholder="contact@example.com"
                    disabled={loading || ctxLoading}
                  />
                </div>
              </ScaleIn>

              <div className="flex gap-gutter-sm pt-gutter-md">
                <Link
                  to={routes.organisation.list}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  disabled={loading || ctxLoading}
                >
                  {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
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

export default OrganisationFormPage;

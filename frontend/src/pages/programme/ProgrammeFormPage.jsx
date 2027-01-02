// Programme Create/Edit Page
// Mirrors backend programme create/edit routes

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, min, numeric, minLength } from '../../utils/validation';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ProgrammeFormPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    totalBudget: '',
    currency: 'USD',
    startDate: '',
    endDate: '',
    applicationStartDate: '',
    applicationEndDate: '',
    eligibilityCriteria: {},
    evaluationCriteria: {},
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadProgramme();
    }
  }, [isEdit, id]);

  const loadProgramme = async () => {
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // const response = await programmeService.getById(id);
      // const data = response.data || response;
      // setFormData({
      //   title: data.title,
      //   shortDescription: data.shortDescription,
      //   description: data.description,
      //   totalBudget: data.totalBudget,
      //   currency: data.currency,
      //   startDate: data.startDate?.split('T')[0],
      //   endDate: data.endDate?.split('T')[0],
      //   applicationStartDate: data.applicationStartDate?.split('T')[0],
      //   applicationEndDate: data.applicationEndDate?.split('T')[0],
      //   eligibilityCriteria: data.eligibilityCriteria,
      //   evaluationCriteria: data.evaluationCriteria,
      // });
    } catch (err) {
      console.error('Failed to load programme:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      title: [required, minLength(3)],
      totalBudget: [required, numeric, min(1)],
      startDate: [required],
      endDate: [required],
      applicationStartDate: [required],
      applicationEndDate: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // if (isEdit) {
      //   await programmeService.update(id, formData);
      // } else {
      //   await programmeService.create({ ...formData, organisationId: currentOrganisation.id });
      // }
      navigate(routes.programme.list);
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
                  to={routes.programme.list}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber">{isEdit ? 'Edit Programme' : 'Create Programme'}</h1>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {error && (
              <div className="mb-gutter-md p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <ScaleIn duration={400} delay={50}>
              <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden">
                <div className="p-gutter-lg">
                  <form onSubmit={handleSubmit} className="space-y-gutter-lg">
                    <div className="form-section space-y-gutter-sm">
                      <h3 className="font-headline text-headline-md text-umber">Basic Information</h3>
                      <div className="space-y-gutter-sm">
                        <div className="form-group">
                          <label htmlFor="title" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Title <span className="text-error">*</span>
                          </label>
                          <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className={inputClasses('title')}
                            placeholder="Enter programme title"
                            disabled={loading}
                          />
                          {errors.title && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.title}</span>
                          )}
                        </div>

                        <div className="form-group">
                          <label htmlFor="shortDescription" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Short Description
                          </label>
                          <input
                            type="text"
                            id="shortDescription"
                            name="shortDescription"
                            value={formData.shortDescription}
                            onChange={handleChange}
                            className={inputClasses('shortDescription')}
                            placeholder="Brief summary for listings"
                            disabled={loading}
                          />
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
                            rows={4}
                            placeholder="Full programme description"
                            disabled={loading}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-section space-y-gutter-sm">
                      <h3 className="font-headline text-headline-md text-umber">Budget & Currency</h3>
                      <div className="grid gap-gutter-sm lg:grid-cols-2">
                        <div className="form-group">
                          <label htmlFor="totalBudget" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Total Budget <span className="text-error">*</span>
                          </label>
                          <input
                            type="number"
                            id="totalBudget"
                            name="totalBudget"
                            value={formData.totalBudget}
                            onChange={handleChange}
                            className={inputClasses('totalBudget')}
                            placeholder="0.00"
                            step="0.01"
                            min="1"
                            disabled={loading}
                          />
                          {errors.totalBudget && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.totalBudget}</span>
                          )}
                        </div>
                        <div className="form-group">
                          <label htmlFor="currency" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Currency
                          </label>
                          <select
                            id="currency"
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                            className={inputClasses('currency')}
                            disabled={loading}
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="form-section space-y-gutter-sm">
                      <h3 className="font-headline text-headline-md text-umber">Dates</h3>
                      <div className="grid gap-gutter-sm lg:grid-cols-2">
                        <div className="form-group">
                          <label htmlFor="startDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Programme Start <span className="text-error">*</span>
                          </label>
                          <input
                            type="date"
                            id="startDate"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            className={inputClasses('startDate')}
                            disabled={loading}
                          />
                          {errors.startDate && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.startDate}</span>
                          )}
                        </div>
                        <div className="form-group">
                          <label htmlFor="endDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Programme End <span className="text-error">*</span>
                          </label>
                          <input
                            type="date"
                            id="endDate"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            className={inputClasses('endDate')}
                            disabled={loading}
                          />
                          {errors.endDate && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.endDate}</span>
                          )}
                        </div>
                        <div className="form-group">
                          <label htmlFor="applicationStartDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Applications Open <span className="text-error">*</span>
                          </label>
                          <input
                            type="date"
                            id="applicationStartDate"
                            name="applicationStartDate"
                            value={formData.applicationStartDate}
                            onChange={handleChange}
                            className={inputClasses('applicationStartDate')}
                            disabled={loading}
                          />
                          {errors.applicationStartDate && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.applicationStartDate}</span>
                          )}
                        </div>
                        <div className="form-group">
                          <label htmlFor="applicationEndDate" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Applications Close <span className="text-error">*</span>
                          </label>
                          <input
                            type="date"
                            id="applicationEndDate"
                            name="applicationEndDate"
                            value={formData.applicationEndDate}
                            onChange={handleChange}
                            className={inputClasses('applicationEndDate')}
                            disabled={loading}
                          />
                          {errors.applicationEndDate && (
                            <span className="mt-gutter-xs block font-body text-xs text-error">{errors.applicationEndDate}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="form-section space-y-gutter-sm">
                      <h3 className="font-headline text-headline-md text-umber">Criteria (JSON)</h3>
                      <div className="grid gap-gutter-sm lg:grid-cols-2">
                        <div className="form-group">
                          <label htmlFor="eligibilityCriteria" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Eligibility Criteria
                          </label>
                          <textarea
                            id="eligibilityCriteria"
                            name="eligibilityCriteria"
                            value={JSON.stringify(formData.eligibilityCriteria, null, 2)}
                            onChange={(e) => {
                              try {
                                setFormData((prev) => ({
                                  ...prev,
                                  eligibilityCriteria: JSON.parse(e.target.value),
                                }));
                              } catch (err) {
                                // Invalid JSON, ignore
                              }
                            }}
                            rows={6}
                            placeholder='{"minAge": 18, "maxAge": 65, "residency": "required"}'
                            disabled={loading}
                            className={inputClasses('eligibilityCriteria') + ' font-mono text-sm'}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="evaluationCriteria" className="block mb-gutter-xs font-label text-label-md text-umber">
                            Evaluation Criteria
                          </label>
                          <textarea
                            id="evaluationCriteria"
                            name="evaluationCriteria"
                            value={JSON.stringify(formData.evaluationCriteria, null, 2)}
                            onChange={(e) => {
                              try {
                                setFormData((prev) => ({
                                  ...prev,
                                  evaluationCriteria: JSON.parse(e.target.value),
                                }));
                              } catch (err) {
                                // Invalid JSON, ignore
                              }
                            }}
                            rows={6}
                            placeholder='{"criteria": [{"name": "Innovation", "weight": 0.4}, {"name": "Impact", "weight": 0.6}]}'
                            disabled={loading}
                            className={inputClasses('evaluationCriteria') + ' font-mono text-sm'}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-actions pt-gutter-md border-t border-outline-variant/60 flex gap-gutter-sm justify-end">
                      <Link
                        to={routes.programme.list}
                        className="inline-flex items-center justify-center gap-gutter-xs rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                      >
                        Cancel
                      </Link>
                      <button
                        type="submit"
                        className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                        disabled={loading}
                      >
                        {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </ScaleIn>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-2xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default ProgrammeFormPage;

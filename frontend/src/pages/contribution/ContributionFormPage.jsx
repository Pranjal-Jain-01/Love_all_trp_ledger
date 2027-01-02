// Contribution Create/Edit Page
// Mirrors backend contribution create/edit routes

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, min, numeric } from '../../utils/validation';
import { SlideUp, ScaleIn } from '../../components/animations';
import { contributionService, programmeService } from '../../services';

export function ContributionFormPage() {
  const { id } = useParams();
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    currency: 'USD',
    programmeId: '',
  });
  const [programmes, setProgrammes] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submissionLock = useRef(false);

  useEffect(() => {
    loadProgrammes();
    if (isEdit) {
      loadContribution();
    }
  }, [isEdit, id]);

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    try {
      const response = await programmeService.list({ orgId: currentOrganisation.id });
      setProgrammes(response.data || response);
    } catch (err) {
      console.error('Failed to load programmes:', err);
    }
  };

  const loadContribution = async () => {
    try {
      const response = await contributionService.getById(id);
      const data = response.data || response;
      setFormData({
        title: data.title,
        description: data.description,
        amount: data.amount,
        currency: data.currency,
        programmeId: data.programmeId,
      });
    } catch (err) {
      console.error('Failed to load contribution:', err);
    }
  };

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
      title: [required],
      amount: [required, numeric, min(0.01)],
      programmeId: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    if (submissionLock.current) return;
    submissionLock.current = true;
    try {
      if (isEdit) {
        await contributionService.update(id, formData);
      } else {
        await contributionService.create({ ...formData, organisationId: currentOrganisation.id });
      }
      // Navigate only after the server confirms the operation.
      navigate(routes.contribution.list);
    } catch (err) {
      setError(err.message || (isEdit ? 'Update failed' : 'Creation failed'));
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
              to={routes.contribution.list}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">{isEdit ? 'Edit Contribution' : 'New Contribution'}</h1>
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
                <label htmlFor="title" className="block mb-gutter-xs font-label text-label-md text-umber">Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className={inputClasses('title')}
                  placeholder="Enter contribution title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
                {errors.title && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="description" className="block mb-gutter-xs font-label text-label-md text-umber">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  className={inputClasses('description')}
                  placeholder="Describe the contribution"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={loading}
                />
                {errors.description && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.description}</span>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="form-group">
                  <label htmlFor="amount" className="block mb-gutter-xs font-label text-label-md text-umber">Amount *</label>
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className={inputClasses('amount')}
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                  {errors.amount && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.amount}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="currency" className="block mb-gutter-xs font-label text-label-md text-umber">Currency</label>
                  <select
                    id="currency"
                    name="currency"
                    className={inputClasses('currency')}
                    value={formData.currency}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="programmeId" className="block mb-gutter-xs font-label text-label-md text-umber">Programme *</label>
                <select
                  id="programmeId"
                  name="programmeId"
                  className={inputClasses('programmeId')}
                  value={formData.programmeId}
                  onChange={handleChange}
                  disabled={loading}
                  required
                >
                  <option value="">Select a programme</option>
                  {programmes.map(prog => (
                    <option key={prog.id} value={prog.id}>{prog.title}</option>
                  ))}
                </select>
                {errors.programmeId && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.programmeId}</span>}
              </div>

              <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant/60">
                <Link
                  to={routes.contribution.list}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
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

export default ContributionFormPage;

// Disbursement Create Page
// Mirrors backend disbursement create route
// Loads contributions and organisation members (recipients) from the backend API
// for the form selects on mount.

import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { useApi } from '../../hooks/useApi';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, min, numeric } from '../../utils/validation';
import { Link } from 'react-router-dom';
import DataError from '../../components/common/DataError';
import { contributionService } from '../../services/contribution/contribution.service';
import { organisationService } from '../../services/organisation/organisation.service';
import { disbursementService } from '../../services/disbursement/disbursement.service';
import { SlideUp, ScaleIn } from '../../components/animations';
import { FormSkeleton } from '@/components/skeletons';

export function DisbursementFormPage() {
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const orgId = currentOrganisation?.id;

  const [formData, setFormData] = useState({
    contributionId: '',
    recipientId: '',
    recipientAccount: '',
    amount: '',
    currency: 'USD',
    scheduledDate: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submissionLock = useRef(false);

  // Initial data fetch: approved contributions (contribution select) and
  // organisation members (recipient select). Skipped when no organisation.
  const { data: contributionsData, loading: contributionsLoading, error: contributionsError, refetch: refetchContributions } = useApi(
    async () => {
      if (!orgId) return { data: [] };
      return contributionService.list({ orgId, status: 'approved' });
    },
    [orgId]
  );
  const { data: membersData, loading: membersLoading, error: membersError, refetch: refetchMembers } = useApi(
    async () => {
      if (!orgId) return { data: [] };
      return organisationService.getMembers(orgId);
    },
    [orgId]
  );

  const contributions = (contributionsData && contributionsData.data) || [];
  const recipients = (membersData && membersData.data) || [];

  const initialLoading = contributionsLoading || membersLoading;
  const initialError = contributionsError || membersError;

  const refetchAll = useCallback(() => {
    refetchContributions();
    refetchMembers();
  }, [refetchContributions, refetchMembers]);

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
      contributionId: [required],
      recipientId: [required],
      recipientAccount: [required],
      amount: [required, numeric, min(0.01)],
      scheduledDate: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    if (submissionLock.current) return;
    submissionLock.current = true;
    try {
      await disbursementService.create({
        ...formData,
        organisationId: currentOrganisation?.id,
      });
      navigate(routes.disbursement.list);
    } catch (err) {
      setError(err.message || 'Creation failed');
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
              to={routes.disbursement.list}
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
              ← Back
            </Link>
            <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">New Disbursement</h1>
          </div>

          {initialLoading ? (
            <FormSkeleton />
          ) : initialError ? (
            <ScaleIn duration={400} delay={50}>
              <DataError onRetry={refetchAll} />
            </ScaleIn>
          ) : (
            <ScaleIn duration={400} delay={50}>
              <form onSubmit={handleSubmit} className="p-gutter-lg space-y-gutter-lg">
                {error && (
                  <div className="bg-error-container border border-error/30 rounded-md p-gutter-md mb-gutter-md text-on-error-container" role="alert" aria-live="polite">
                    <span className="material-symbols-outlined text-[24px] text-error mb-gutter-xs inline-block" aria-hidden="true">error</span>
                    <p className="font-body text-body-sm">{error}</p>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="contributionId" className="block mb-gutter-xs font-label text-label-md text-umber">Contribution *</label>
                  <select
                    id="contributionId"
                    name="contributionId"
                    className={inputClasses('contributionId')}
                    value={formData.contributionId}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  >
                    <option value="">Select contribution</option>
                    {contributions.map(contrib => (
                      <option key={contrib.id} value={contrib.id}>
                        {contrib.title} ({contrib.amount} {contrib.currency})
                      </option>
                    ))}
                  </select>
                  {errors.contributionId && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.contributionId}</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="form-group">
                    <label htmlFor="recipientId" className="block mb-gutter-xs font-label text-label-md text-umber">Recipient *</label>
                    <select
                      id="recipientId"
                      name="recipientId"
                      className={inputClasses('recipientId')}
                      value={formData.recipientId}
                      onChange={handleChange}
                      disabled={loading}
                      required
                    >
                      <option value="">Select recipient</option>
                      {recipients.map(recipient => (
                        <option key={recipient.id} value={recipient.id}>
                          {recipient.firstName} {recipient.lastName} ({recipient.email})
                        </option>
                      ))}
                    </select>
                    {errors.recipientId && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.recipientId}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="recipientAccount" className="block mb-gutter-xs font-label text-label-md text-umber">Recipient Account *</label>
                    <input
                      type="text"
                      id="recipientAccount"
                      name="recipientAccount"
                      className={inputClasses('recipientAccount')}
                      placeholder="Bank account number"
                      value={formData.recipientAccount}
                      onChange={handleChange}
                      disabled={loading}
                      required
                    />
                    {errors.recipientAccount && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.recipientAccount}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="form-group">
                    <label htmlFor="amount" className="block mb-gutter-xs font-label text-label-md text-umber">Amount *</label>
                    <input
                      type="number"
                      id="amount"
                      name="amount"
                      className={inputClasses('amount')}
                      placeholder="0.00"
                      value={formData.amount}
                      onChange={handleChange}
                      step="0.01"
                      min="0.01"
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
                  <label htmlFor="scheduledDate" className="block mb-gutter-xs font-label text-label-md text-umber">Scheduled Date *</label>
                  <input
                    type="date"
                    id="scheduledDate"
                    name="scheduledDate"
                    className={inputClasses('scheduledDate')}
                    value={formData.scheduledDate}
                    onChange={handleChange}
                    disabled={loading}
                    required
                  />
                  {errors.scheduledDate && <span className="mt-gutter-xs block font-body text-body-sm text-error">{errors.scheduledDate}</span>}
                </div>

                <div className="flex flex-wrap justify-end gap-gutter-sm pt-gutter-md border-t border-outline-variant/60">
                  <Link
                    to={routes.disbursement.list}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-surface-container-low text-umber font-label text-label-md px-4 py-2 hover:bg-surface-container-low/90 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={loading}
                    className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    {loading ? 'Creating...' : 'Create Disbursement'}
                  </button>
                </div>
              </form>
            </ScaleIn>
          )}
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

export default DisbursementFormPage;

// Disbursement Create Page
// Mirrors backend disbursement create route
// Loads contributions and organisation members (recipients) from the backend API
// for the form selects on mount.

import { useState, useCallback } from 'react';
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
import { SlideUp, ScaleIn } from '../../components/animations';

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
    try {
      // const { disbursementService } = await import('../../services/disbursement/disbursement.service');
      // await disbursementService.create({ ...formData, organisationId: currentOrganisation.id });
      navigate(routes.disbursement.list);
    } catch (err) {
      setError(err.message || 'Creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page disbursement-form-page">
      <div className="page-header">
        <Link to={routes.disbursement.list} className="back-link">← Back</Link>
        <h1>New Disbursement</h1>
      </div>

      {initialLoading ? (
        <div className="page-loading">Loading disbursement form data...</div>
      ) : initialError ? (
        <DataError onRetry={refetchAll} />
      ) : (
        <ScaleIn duration={400} delay={50}>
          <div className="card">
            <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form">
              <div className="form-group">
                <label htmlFor="contributionId">Contribution *</label>
                <select
                  id="contributionId"
                  name="contributionId"
                  value={formData.contributionId}
                  onChange={handleChange}
                  className={errors.contributionId ? 'error' : ''}
                  disabled={loading}
                >
                  <option value="">Select contribution</option>
                  {contributions.map(contrib => (
                    <option key={contrib.id} value={contrib.id}>
                      {contrib.title} ({contrib.amount} {contrib.currency})
                    </option>
                  ))}
                </select>
                {errors.contributionId && <span className="error-message">{errors.contributionId}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="recipientId">Recipient *</label>
                  <select
                    id="recipientId"
                    name="recipientId"
                    value={formData.recipientId}
                    onChange={handleChange}
                    className={errors.recipientId ? 'error' : ''}
                    disabled={loading}
                  >
                    <option value="">Select recipient</option>
                    {recipients.map(recipient => (
                      <option key={recipient.id} value={recipient.id}>
                        {recipient.firstName} {recipient.lastName} ({recipient.email})
                      </option>
                    ))}
                  </select>
                  {errors.recipientId && <span className="error-message">{errors.recipientId}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="recipientAccount">Recipient Account *</label>
                  <input
                    type="text"
                    id="recipientAccount"
                    name="recipientAccount"
                    value={formData.recipientAccount}
                    onChange={handleChange}
                    className={errors.recipientAccount ? 'error' : ''}
                    placeholder="Bank account number"
                    disabled={loading}
                  />
                  {errors.recipientAccount && <span className="error-message">{errors.recipientAccount}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="amount">Amount *</label>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    className={errors.amount ? 'error' : ''}
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                    disabled={loading}
                  />
                  {errors.amount && <span className="error-message">{errors.amount}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="currency">Currency</label>
                  <select
                    id="currency"
                    name="currency"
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
                <label htmlFor="scheduledDate">Scheduled Date *</label>
                <input
                  type="date"
                  id="scheduledDate"
                  name="scheduledDate"
                  value={formData.scheduledDate}
                  onChange={handleChange}
                  className={errors.scheduledDate ? 'error' : ''}
                  disabled={loading}
                />
                {errors.scheduledDate && <span className="error-message">{errors.scheduledDate}</span>}
              </div>

              <div className="form-actions">
                <Link to={routes.disbursement.list} className="btn btn-secondary">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create Disbursement'}
                </button>
              </div>
            </form>
          </div>
        </div>
        </ScaleIn>
      )}
    </div>
  );
}

export default DisbursementFormPage;

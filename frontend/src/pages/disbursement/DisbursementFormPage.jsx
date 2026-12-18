// Disbursement Create Page
// Mirrors backend disbursement create route

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, min, numeric } from '../../utils/validation';
import { Link } from 'react-router-dom';

export function DisbursementFormPage() {
  const { currentOrganisation } = useOrganisationContext();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    contributionId: '',
    recipientId: '',
    recipientAccount: '',
    amount: '',
    currency: 'USD',
    scheduledDate: '',
  });
  const [contributions, setContributions] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadContributions();
    loadRecipients();
  }, []);

  const loadContributions = async () => {
    if (!currentOrganisation?.id) return;
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // const response = await contributionService.list({ orgId: currentOrganisation.id, status: 'approved' });
      // setContributions(response.data || response);
    } catch (err) {
      console.error('Failed to load contributions:', err);
    }
  };

  const loadRecipients = async () => {
    if (!currentOrganisation?.id) return;
    try {
      // const { organisationService } = await import('../../services/organisation/organisation.service');
      // const response = await organisationService.getMembers(currentOrganisation.id);
      // setRecipients(response.data || response);
    } catch (err) {
      console.error('Failed to load recipients:', err);
    }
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
    <div className="page disbursement-form-page">
      <div className="page-header">
        <Link to={routes.disbursement.list} className="back-link">← Back</Link>
        <h1>New Disbursement</h1>
      </div>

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
    </div>
  );
}

export default DisbursementFormPage;
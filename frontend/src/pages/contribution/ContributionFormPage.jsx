// Contribution Create/Edit Page
// Mirrors backend contribution create/edit routes

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, min, numeric } from '../../utils/validation';
import { Link } from 'react-router-dom';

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

  useEffect(() => {
    loadProgrammes();
    if (isEdit) {
      loadContribution();
    }
  }, [isEdit, id]);

  const loadProgrammes = async () => {
    if (!currentOrganisation?.id) return;
    try {
      // const { programmeService } = await import('../../services/programme/programme.service');
      // const response = await programmeService.list({ orgId: currentOrganisation.id });
      // setProgrammes(response.data || response);
    } catch (err) {
      console.error('Failed to load programmes:', err);
    }
  };

  const loadContribution = async () => {
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // const response = await contributionService.getById(id);
      // const data = response.data || response;
      // setFormData({
      //   title: data.title,
      //   description: data.description,
      //   amount: data.amount,
      //   currency: data.currency,
      //   programmeId: data.programmeId,
      // });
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
    try {
      // const { contributionService } = await import('../../services/contribution/contribution.service');
      // if (isEdit) {
      //   await contributionService.update(id, formData);
      // } else {
      //   await contributionService.create({ ...formData, organisationId: currentOrganisation.id });
      // }
      navigate(routes.contribution.list);
    } catch (err) {
      setError(err.message || (isEdit ? 'Update failed' : 'Creation failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page contribution-form-page">
      <div className="page-header">
        <Link to={routes.contribution.list} className="back-link">← Back</Link>
        <h1>{isEdit ? 'Edit Contribution' : 'New Contribution'}</h1>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={errors.title ? 'error' : ''}
                placeholder="Enter contribution title"
                disabled={loading}
              />
              {errors.title && <span className="error-message">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the contribution"
                disabled={loading}
              />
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
              <label htmlFor="programmeId">Programme *</label>
              <select
                id="programmeId"
                name="programmeId"
                value={formData.programmeId}
                onChange={handleChange}
                className={errors.programmeId ? 'error' : ''}
                disabled={loading}
              >
                <option value="">Select a programme</option>
                {programmes.map(prog => (
                  <option key={prog.id} value={prog.id}>{prog.title}</option>
                ))}
              </select>
              {errors.programmeId && <span className="error-message">{errors.programmeId}</span>}
            </div>

            <div className="form-actions">
              <Link to={routes.contribution.list} className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ContributionFormPage;
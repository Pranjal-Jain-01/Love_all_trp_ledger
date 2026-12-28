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
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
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

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page programme-form-page">
      <div className="page-header">
        <Link to={routes.programme.list} className="back-link">← Back</Link>
        <h1>{isEdit ? 'Edit Programme' : 'Create Programme'}</h1>
      </div>

      <ScaleIn duration={400} delay={50}>
        <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={errors.title ? 'error' : ''}
                  placeholder="Enter programme title"
                  disabled={loading}
                />
                {errors.title && <span className="error-message">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="shortDescription">Short Description</label>
                <input
                  type="text"
                  id="shortDescription"
                  name="shortDescription"
                  value={formData.shortDescription}
                  onChange={handleChange}
                  placeholder="Brief summary for listings"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Full programme description"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Budget & Currency</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="totalBudget">Total Budget *</label>
                  <input
                    type="number"
                    id="totalBudget"
                    name="totalBudget"
                    value={formData.totalBudget}
                    onChange={handleChange}
                    className={errors.totalBudget ? 'error' : ''}
                    placeholder="0.00"
                    step="0.01"
                    min="1"
                    disabled={loading}
                  />
                  {errors.totalBudget && <span className="error-message">{errors.totalBudget}</span>}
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
            </div>

            <div className="form-section">
              <h3>Dates</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">Programme Start *</label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    className={errors.startDate ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.startDate && <span className="error-message">{errors.startDate}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="endDate">Programme End *</label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    className={errors.endDate ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.endDate && <span className="error-message">{errors.endDate}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="applicationStartDate">Applications Open *</label>
                  <input
                    type="date"
                    id="applicationStartDate"
                    name="applicationStartDate"
                    value={formData.applicationStartDate}
                    onChange={handleChange}
                    className={errors.applicationStartDate ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.applicationStartDate && <span className="error-message">{errors.applicationStartDate}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="applicationEndDate">Applications Close *</label>
                  <input
                    type="date"
                    id="applicationEndDate"
                    name="applicationEndDate"
                    value={formData.applicationEndDate}
                    onChange={handleChange}
                    className={errors.applicationEndDate ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.applicationEndDate && <span className="error-message">{errors.applicationEndDate}</span>}
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Criteria (JSON)</h3>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="eligibilityCriteria">Eligibility Criteria</label>
                  <textarea
                    id="eligibilityCriteria"
                    name="eligibilityCriteria"
                    value={JSON.stringify(formData.eligibilityCriteria, null, 2)}
                    onChange={e => {
                      try {
                        setFormData(prev => ({
                          ...prev,
                          eligibilityCriteria: JSON.parse(e.target.value)
                        }));
                      } catch (err) {
                        // Invalid JSON, ignore
                      }
                    }}
                    rows={6}
                    placeholder='{"minAge": 18, "maxAge": 65, "residency": "required"}'
                    disabled={loading}
                    style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="evaluationCriteria">Evaluation Criteria</label>
                  <textarea
                    id="evaluationCriteria"
                    name="evaluationCriteria"
                    value={JSON.stringify(formData.evaluationCriteria, null, 2)}
                    onChange={e => {
                      try {
                        setFormData(prev => ({
                          ...prev,
                          evaluationCriteria: JSON.parse(e.target.value)
                        }));
                      } catch (err) {
                        // Invalid JSON, ignore
                      }
                    }}
                    rows={6}
                    placeholder='{"criteria": [{"name": "Innovation", "weight": 0.4}, {"name": "Impact", "weight": 0.6}]}'
                    disabled={loading}
                    style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <Link to={routes.programme.list} className="btn btn-secondary">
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
      </ScaleIn>
    </div>
    </SlideUp>
  );
}

export default ProgrammeFormPage;
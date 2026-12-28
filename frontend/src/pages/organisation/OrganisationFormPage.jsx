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

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page organisation-form-page">
      <div className="page-header">
        <Link to={routes.organisation.list} className="back-link">← Back</Link>
        <h1>{isEdit ? 'Edit Organisation' : 'Create Organisation'}</h1>
      </div>

      <ScaleIn duration={400} delay={50}>
        <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="name">Organisation Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={errors.name ? 'error' : ''}
                placeholder="Enter organisation name"
                disabled={loading || ctxLoading}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={errors.description ? 'error' : ''}
                placeholder="Describe your organisation"
                rows={4}
                disabled={loading || ctxLoading}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="website">Website</label>
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className={errors.website ? 'error' : ''}
                placeholder="https://example.com"
                disabled={loading || ctxLoading}
              />
              {errors.website && <span className="error-message">{errors.website}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="address">Address</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="123 Main St, City, Country"
                  disabled={loading || ctxLoading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="+1 (555) 123-4567"
                  disabled={loading || ctxLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Contact Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                placeholder="contact@example.com"
                disabled={loading || ctxLoading}
              />
            </div>

            <div className="form-actions">
              <Link to={routes.organisation.list} className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || ctxLoading}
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

export default OrganisationFormPage;
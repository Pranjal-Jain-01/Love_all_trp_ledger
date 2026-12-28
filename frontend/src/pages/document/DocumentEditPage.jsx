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
import { SlideUp, Skeleton } from '../../components/animations';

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

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-gutter-md">
      <Skeleton width="220px" height="16px" />
      <p className="font-body text-body-md text-on-surface-variant">Loading document…</p>
    </div>
  );
  if (apiError) return <DataError onRetry={refetch} />;
  if (!doc) return <div className="page-error">Document not found</div>;

  return (
    <div className="page document-edit-page">
      <SlideUp duration={500} delay={60}>
        <div className="page-header">
          <Link to={routes.document.detail(id)} className="back-link">← Back</Link>
          <h1>Edit Document</h1>
        </div>

        <div className="card">
          <div className="card-body">
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form">
              <ScaleIn duration={400} delay={100} className="space-y-gutter-lg">
                <div className="form-group">
                  <label htmlFor="name">Document Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={errors.name ? 'error' : ''}
                    placeholder="Enter document name"
                    disabled={loading}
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
                    rows={4}
                    placeholder="Optional description"
                    disabled={loading}
                  />
                </div>

                <div className="form-actions">
                  <Link to={routes.document.detail(id)} className="btn btn-secondary">
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? 'Updating...' : 'Update Document'}
                  </button>
                </div>
              </ScaleIn>
            </form>
          </div>
        </div>
      </SlideUp>
    </div>
  );
}

export default DocumentEditPage;
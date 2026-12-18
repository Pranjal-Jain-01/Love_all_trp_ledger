// Activity Log Page
// Mirrors backend activity log route

import { useState } from 'react';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required } from '../../utils/validation';
import { Link } from 'react-router-dom';

export function ActivityLogPage() {
  const { currentOrganisation } = useOrganisationContext();
  const [formData, setFormData] = useState({
    type: 'create',
    description: '',
    entityType: '',
    entityId: '',
    metadata: {},
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const typeLabels = {
    login: 'Login',
    logout: 'Logout',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
    view: 'View',
    download: 'Download',
    upload: 'Upload',
    share: 'Share',
    approve: 'Approve',
    reject: 'Reject',
    submit: 'Submit',
    assign: 'Assign',
    unassign: 'Unassign',
    verify: 'Verify',
    process: 'Process',
    export: 'Export',
    import: 'Import',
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
      type: [required],
      description: [required],
      entityType: [required],
      entityId: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      // const { activityService } = await import('../../services/activity/activity.service');
      // await activityService.create({ ...formData, organisationId: currentOrganisation.id });
      alert('Activity logged successfully');
      setFormData({
        type: 'create',
        description: '',
        entityType: '',
        entityId: '',
        metadata: {},
      });
    } catch (err) {
      setError(err.message || 'Failed to log activity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page activity-log-page">
      <div className="page-header">
        <Link to={routes.activity.list} className="back-link">← Back</Link>
        <h1>Log Activity</h1>
      </div>

      <div className="card">
        <div className="card-body">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label htmlFor="type">Activity Type *</label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={errors.type ? 'error' : ''}
              >
                {Object.entries(typeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              {errors.type && <span className="error-message">{errors.type}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className={errors.description ? 'error' : ''}
                placeholder="Describe the activity"
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="entityType">Entity Type *</label>
                <input
                  type="text"
                  id="entityType"
                  name="entityType"
                  value={formData.entityType}
                  onChange={handleChange}
                  className={errors.entityType ? 'error' : ''}
                  placeholder="e.g., document, contribution"
                />
                {errors.entityType && <span className="error-message">{errors.entityType}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="entityId">Entity ID *</label>
                <input
                  type="text"
                  id="entityId"
                  name="entityId"
                  value={formData.entityId}
                  onChange={handleChange}
                  className={errors.entityId ? 'error' : ''}
                  placeholder="e.g., 123"
                />
                {errors.entityId && <span className="error-message">{errors.entityId}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="metadata">Metadata (JSON)</label>
              <textarea
                id="metadata"
                name="metadata"
                value={JSON.stringify(formData.metadata, null, 2)}
                onChange={e => {
                  try {
                    setFormData(prev => ({ ...prev, metadata: JSON.parse(e.target.value) }));
                  } catch {}
                }}
                rows={4}
                placeholder='{"key": "value"}'
                style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
              />
            </div>

            <div className="form-actions">
              <Link to={routes.activity.list} className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Logging...' : 'Log Activity'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ActivityLogPage;
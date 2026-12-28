// Organisation Settings Page
// Mirrors backend organisation settings route

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';
import { SlideUp, StaggeredList, ScaleIn } from '../../components/animations';

export function OrganisationSettingsPage() {
  const { id } = useParams();
  const { updateOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'branding', label: 'Branding' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'security', label: 'Security' },
    { id: 'danger', label: 'Danger Zone' },
  ];

  const handleSave = async (data) => {
    setLoading(true);
    try {
      await updateOrganisation(id, data);
      setMessage('Settings saved successfully');
    } catch (err) {
      setMessage(err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="page organisation-settings-page">
      <div className="page-header">
        <Link to={routes.organisation.detail(id)} className="back-link">← Back</Link>
        <h1>Settings</h1>
        <p>Manage organisation configuration</p>
      </div>

      {message && (
        <ScaleIn duration={300} delay={50}>
          <div className="alert alert-info">{message}</div>
        </ScaleIn>
      )}

      <div className="settings-layout">
        <nav className="settings-sidebar">
          <ul>
            {tabs.map((tab, i) => (
              <li key={tab.id} className="animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
                <button
                  className={activeTab === tab.id ? 'active' : ''}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="settings-content">
          <ScaleIn duration={300} delay={50}>
            {activeTab === 'general' && (
            <GeneralSettingsForm orgId={id} onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'branding' && (
            <BrandingSettingsForm orgId={id} onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'notifications' && (
            <NotificationSettingsForm orgId={id} onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'security' && (
            <SecuritySettingsForm orgId={id} onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'danger' && (
            <DangerZone orgId={id} />
          )}
          </ScaleIn>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

function GeneralSettingsForm({ orgId, onSave, loading }) {
  const [formData, setFormData] = useState({ name: '', description: '', website: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="settings-form">
      <h3>General Settings</h3>
      <div className="form-group">
        <label>Organisation Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="form-control"
        />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea
          value={formData.description}
          onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
          className="form-control"
          rows={3}
        />
      </div>
      <div className="form-group">
        <label>Website</label>
        <input
          type="url"
          value={formData.website}
          onChange={e => setFormData(prev => ({ ...prev, website: e.target.value }))}
          className="form-control"
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function BrandingSettingsForm({ orgId, onSave, loading }) {
  const [formData, setFormData] = useState({ logo: '', primaryColor: '#007bff' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="settings-form">
      <h3>Branding</h3>
      <div className="form-group">
        <label>Logo URL</label>
        <input
          type="url"
          value={formData.logo}
          onChange={e => setFormData(prev => ({ ...prev, logo: e.target.value }))}
          className="form-control"
        />
      </div>
      <div className="form-group">
        <label>Primary Color</label>
        <input
          type="color"
          value={formData.primaryColor}
          onChange={e => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
          className="form-control"
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function NotificationSettingsForm({ orgId, onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Notifications</h3>
      <p>Notification settings coming soon...</p>
    </div>
  );
}

function SecuritySettingsForm({ orgId, onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Security</h3>
      <p>Security settings (2FA, SSO, etc.) coming soon...</p>
    </div>
  );
}

function DangerZone({ orgId }) {
  return (
    <div className="settings-form danger-zone">
      <h3>Danger Zone</h3>
      <p className="warning-text">Once you delete this organisation, there is no going back. Please be certain.</p>
      <button className="btn btn-danger">Delete Organisation</button>
    </div>
  );
}

export default OrganisationSettingsPage;

// Admin Settings Page
// Mirrors backend admin settings route

import { useState } from 'react';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';

export function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'security', label: 'Security' },
    { id: 'email', label: 'Email' },
    { id: 'integrations', label: 'Integrations' },
    { id: 'maintenance', label: 'Maintenance' },
  ];

  return (
    <div className="page admin-settings-page">
      <div className="page-header">
        <h1>System Settings</h1>
        <p>Configure system-wide settings</p>
      </div>

      {message && <div className="alert alert-info">{message}</div>}

      <div className="settings-layout">
        <nav className="settings-sidebar">
          <ul>
            {tabs.map(tab => (
              <li key={tab.id}>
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
          {activeTab === 'general' && (
            <GeneralSettingsForm onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'security' && (
            <SecuritySettingsForm onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'email' && (
            <EmailSettingsForm onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'integrations' && (
            <IntegrationsSettingsForm onSave={handleSave} loading={loading} />
          )}
          {activeTab === 'maintenance' && (
            <MaintenanceSettingsForm onSave={handleSave} loading={loading} />
          )}
        </div>
      </div>
    </div>
  );
}

function handleSave(data) {
  // Handle save
}

function GeneralSettingsForm({ onSave, loading }) {
  const [formData, setFormData] = useState({
    siteName: 'Love All TRP Ledger',
    siteUrl: 'https://lovealltrpledger.com',
    supportEmail: 'support@lovealltrpledger.com',
    defaultCurrency: 'USD',
    timezone: 'UTC',
    maintenanceMode: false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="settings-form">
      <h3>General Settings</h3>
      <div className="form-group">
        <label>Site Name</label>
        <input type="text" value={formData.siteName} onChange={e => setFormData(prev => ({ ...prev, siteName: e.target.value }))} className="form-control" />
      </div>
      <div className="form-group">
        <label>Site URL</label>
        <input type="url" value={formData.siteUrl} onChange={e => setFormData(prev => ({ ...prev, siteUrl: e.target.value }))} className="form-control" />
      </div>
      <div className="form-group">
        <label>Support Email</label>
        <input type="email" value={formData.supportEmail} onChange={e => setFormData(prev => ({ ...prev, supportEmail: e.target.value }))} className="form-control" />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Default Currency</label>
          <select value={formData.defaultCurrency} onChange={e => setFormData(prev => ({ ...prev, defaultCurrency: e.target.value }))} className="form-control">
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <div className="form-group">
          <label>Timezone</label>
          <select value={formData.timezone} onChange={e => setFormData(prev => ({ ...prev, timezone: e.target.value }))} className="form-control">
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern Time</option>
            <option value="America/Los_Angeles">Pacific Time</option>
            <option value="Europe/London">London</option>
          </select>
        </div>
      </div>
      <div className="form-group form-check">
        <input
          type="checkbox"
          id="maintenanceMode"
          checked={formData.maintenanceMode}
          onChange={e => setFormData(prev => ({ ...prev, maintenanceMode: e.target.checked }))}
        />
        <label htmlFor="maintenanceMode">Maintenance Mode</label>
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function SecuritySettingsForm({ onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Security Settings</h3>
      <p>Configure authentication and security policies.</p>
      <div className="form-group form-check">
        <input type="checkbox" id="require2FA" defaultChecked />
        <label htmlFor="require2FA">Require Two-Factor Authentication for admins</label>
      </div>
      <div className="form-group form-check">
        <input type="checkbox" id="sessionTimeout" defaultChecked />
        <label htmlFor="sessionTimeout">Auto-expire inactive sessions</label>
      </div>
      <div className="form-group">
        <label>Session Timeout (minutes)</label>
        <input type="number" defaultValue={60} className="form-control" />
      </div>
      <div className="form-group form-check">
        <input type="checkbox" id="ipWhitelist" />
        <label htmlFor="ipWhitelist">Enable IP Whitelisting</label>
      </div>
      <button type="button" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

function EmailSettingsForm({ onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Email Configuration</h3>
      <p>Configure SMTP and email templates.</p>
      <div className="form-row">
        <div className="form-group">
          <label>SMTP Host</label>
          <input type="text" className="form-control" placeholder="smtp.example.com" />
        </div>
        <div className="form-group">
          <label>SMTP Port</label>
          <input type="number" className="form-control" placeholder="587" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>SMTP Username</label>
          <input type="text" className="form-control" />
        </div>
        <div className="form-group">
          <label>SMTP Password</label>
          <input type="password" className="form-control" />
        </div>
      </div>
      <div className="form-group">
        <label>From Email</label>
        <input type="email" className="form-control" placeholder="noreply@example.com" />
      </div>
      <div className="form-group">
        <label>From Name</label>
        <input type="text" className="form-control" placeholder="Love All TRP Ledger" />
      </div>
      <button type="button" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

function IntegrationsSettingsForm({ onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Integrations</h3>
      <p>Configure third-party integrations.</p>
      <div className="integrations-list">
        <div className="integration-card">
          <div className="integration-info">
            <h4>Slack</h4>
            <p>Send notifications to Slack channels</p>
          </div>
          <button className="btn btn-outline">Configure</button>
        </div>
        <div className="integration-card">
          <div className="integration-info">
            <h4>Webhooks</h4>
            <p>Receive real-time event notifications</p>
          </div>
          <button className="btn btn-outline">Configure</button>
        </div>
        <div className="integration-card">
          <div className="integration-info">
            <h4>API Keys</h4>
            <p>Manage API access for external systems</p>
          </div>
          <button className="btn btn-outline">Manage Keys</button>
        </div>
      </div>
    </div>
  );
}

function MaintenanceSettingsForm({ onSave, loading }) {
  return (
    <div className="settings-form">
      <h3>Maintenance</h3>
      <p>System maintenance and backup settings.</p>
      <div className="form-group form-check">
        <input type="checkbox" id="autoBackup" defaultChecked />
        <label htmlFor="autoBackup">Enable Automatic Backups</label>
      </div>
      <div className="form-group">
        <label>Backup Frequency</label>
        <select className="form-control">
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>
      <div className="form-group">
        <label>Backup Retention (days)</label>
        <input type="number" defaultValue={30} className="form-control" />
      </div>
      <div className="form-group form-check">
        <input type="checkbox" id="logRetention" defaultChecked />
        <label htmlFor="logRetention">Enable Log Retention Policy</label>
      </div>
      <div className="form-group">
        <label>Log Retention (days)</label>
        <input type="number" defaultValue={90} className="form-control" />
      </div>
      <button type="button" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

export default AdminSettingsPage;
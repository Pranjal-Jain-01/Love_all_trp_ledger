// Organisation Settings Page
// Mirrors backend organisation settings route

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrganisationContext } from '../../context/OrganisationContext';
import { routes } from '../../routes';
import { Link } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';
import { validateForm } from '../../utils/validation';
import { required, url } from '../../utils/validation';

export function OrganisationSettingsPage() {
  const { id } = useParams();
  const { updateOrganisation, deleteOrganisation } = useOrganisationContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('info');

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
      setMessageType('success');
    } catch (err) {
      setMessage(err.message || 'Failed to save');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this organisation? This cannot be undone.')) return;
    setLoading(true);
    setMessage('');
    try {
      await deleteOrganisation(id);
      setMessage('Organisation deleted.');
      navigate(routes.organisation.list);
    } catch (err) {
      setMessage(err.message || 'Delete failed');
    } finally {
      setLoading(false);
    }
  };

  const messageVariant = (type) => {
    switch (type) {
      case 'success':
        return 'bg-success-container border border-success/30 text-on-success-container';
      case 'error':
        return 'bg-error-container border border-error/30 text-on-error-container';
      default:
        return 'bg-info-container border border-info/30 text-on-info-container';
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
      <div className="min-h-screen bg-surface py-gutter-xl px-gutter-md sm:px-gutter-lg">
        <CardShell>
          <div className="p-gutter-lg pb-gutter-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md">
              <div>
                <Link
                  to={routes.organisation.detail(id)}
                  className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-umber hover:text-primary hover:underline transition-colors duration-150 mb-gutter-sm"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
                  ← Back
                </Link>
                <h1 className="font-headline text-headline-lg text-umber mb-gutter-xs">Settings</h1>
                <p className="font-body text-body-sm text-on-surface-variant">Manage organisation configuration</p>
              </div>
            </div>
          </div>

          <div className="p-gutter-lg">
            {message && (
              <ScaleIn duration={300} delay={50}>
                <div className={`mb-gutter-md p-gutter-md rounded-md ${messageVariant(messageType)}`} role="alert" aria-live="polite">
                  {message}
                </div>
              </ScaleIn>
            )}

            <div className="rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden flex flex-col lg:flex-row">
              <nav className="lg:w-64 border-r border-outline-variant/60 flex-shrink-0">
                <ul className="p-gutter-sm space-y-gutter-xs">
                  {tabs.map((tab, i) => (
                    <li key={tab.id}>
                      <button
                        className={`flex w-full items-center gap-gutter-sm rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                          activeTab === tab.id
                            ? 'bg-primary text-on-primary'
                            : 'text-on-surface-variant hover:bg-surface-container-low'
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {tabIcon(tab.id)}
                        </span>
                        {tab.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="flex-1 p-gutter-lg overflow-y-auto">
                <ScaleIn duration={300} delay={50}>
                  {activeTab === 'general' && (
                    <GeneralSettingsForm orgId={id} onSave={handleSave} loading={loading} setMessage={setMessage} />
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
                    <DangerZone orgId={id} onDelete={handleDelete} loading={loading} />
                  )}
                </ScaleIn>
              </div>
            </div>
          </div>
        </CardShell>
      </div>
    </SlideUp>
  );
}

function tabIcon(tabId) {
  switch (tabId) {
    case 'general': return 'info';
    case 'branding': return 'branding_watermark';
    case 'notifications': return 'notifications';
    case 'security': return 'security';
    case 'danger': return 'delete';
    default: return 'settings';
  }
}

function GeneralSettingsForm({ orgId, onSave, loading, setMessage }) {
  const [formData, setFormData] = useState({ name: '', description: '', website: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.name.trim()) {
      setMessage('Organisation name is required');
      return;
    }
    onSave(formData);
  };

  const inputClasses = (errorKey) =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60 border-outline-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150`;

  return (
    <form onSubmit={handleSubmit} className="space-y-gutter-md">
      <h3 className="font-headline text-headline-md text-umber mb-gutter-md">General Settings</h3>
      <div className="space-y-gutter-sm">
        <div className="form-group">
          <label htmlFor="orgName" className="block mb-gutter-xs font-label text-label-md text-umber">
            Organisation Name <span className="text-error">*</span>
          </label>
          <input
            id="orgName"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            className={inputClasses('name')}
            placeholder="Organisation name"
          />
        </div>
        <div className="form-group">
          <label htmlFor="orgDescription" className="block mb-gutter-xs font-label text-label-md text-umber">
            Description
          </label>
          <textarea
            id="orgDescription"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            className={inputClasses('description')}
            rows={3}
            placeholder="Short description of the organisation"
          />
        </div>
        <div className="form-group">
          <label htmlFor="orgWebsite" className="block mb-gutter-xs font-label text-label-md text-umber">
            Website
          </label>
          <input
            id="orgWebsite"
            type="url"
            value={formData.website}
            onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
            className={inputClasses('website')}
            placeholder="https://example.com"
          />
        </div>
      </div>
      <button
        type="submit"
        className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        disabled={loading}
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function BrandingSettingsForm({ orgId, onSave, loading }) {
  const [formData, setFormData] = useState({ logo: '', primaryColor: '#B84A27' });

  const inputClasses = () =>
    `w-full px-3 py-2 rounded-md bg-surface-container-lowest border text-body-sm text-on-surface placeholder:text-on-surface-variant/60 border-outline-variant focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150`;

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-gutter-md">
      <h3 className="font-headline text-headline-md text-umber mb-gutter-md">Branding</h3>
      <div className="space-y-gutter-sm">
        <div className="form-group">
          <label htmlFor="orgLogo" className="block mb-gutter-xs font-label text-label-md text-umber">
            Logo URL
          </label>
          <input
            id="orgLogo"
            type="url"
            value={formData.logo}
            onChange={(e) => setFormData((prev) => ({ ...prev, logo: e.target.value }))}
            className={inputClasses()}
            placeholder="https://example.com/logo.png"
          />
        </div>
        <div className="form-group">
          <label htmlFor="orgPrimaryColor" className="block mb-gutter-xs font-label text-label-md text-umber">
            Primary Color
          </label>
          <input
            id="orgPrimaryColor"
            type="color"
            value={formData.primaryColor}
            onChange={(e) => setFormData((prev) => ({ ...prev, primaryColor: e.target.value }))}
            className="w-full h-10 rounded-md border border-outline-variant bg-transparent cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-colors duration-150"
          />
        </div>
      </div>
      <button
        type="submit"
        className="rounded-md bg-primary text-on-primary font-label text-label-md px-4 py-2 hover:bg-primary-hover disabled:bg-primary/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        disabled={loading}
      >
        {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function NotificationSettingsForm({ orgId, onSave, loading }) {
  return (
    <div className="space-y-gutter-md">
      <h3 className="font-headline text-headline-md text-umber mb-gutter-md">Notifications</h3>
      <p className="font-body text-body-sm text-on-surface-variant">Notification settings coming soon...</p>
    </div>
  );
}

function SecuritySettingsForm({ orgId, onSave, loading }) {
  return (
    <div className="space-y-gutter-md">
      <h3 className="font-headline text-headline-md text-umber mb-gutter-md">Security</h3>
      <p className="font-body text-body-sm text-on-surface-variant">Security settings (2FA, SSO, etc.) coming soon...</p>
    </div>
  );
}

function DangerZone({ orgId, onDelete, loading }) {
  return (
    <div className="space-y-gutter-md">
      <h3 className="font-headline text-headline-md text-umber mb-gutter-md">Danger Zone</h3>
      <p className="font-body text-body-sm text-on-surface-variant">
        Once you delete this organisation, there is no going back. Please be certain.
      </p>
      <button
        onClick={onDelete}
        className="rounded-md bg-error text-on-error font-label text-label-md px-4 py-2 hover:bg-error/90 disabled:bg-error/50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error/30"
        disabled={loading}
      >
        {loading ? 'Deleting...' : 'Delete Organisation'}
      </button>
    </div>
  );
}

function CardShell({ children }) {
  return (
    <div className="max-w-6xl mx-auto bg-surface-container-lowest rounded-md border border-outline-variant shadow-sm overflow-hidden">
      {children}
    </div>
  );
}

export default OrganisationSettingsPage;

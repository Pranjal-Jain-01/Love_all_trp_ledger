import { useState, useEffect } from 'react';
import { PageLayout } from '../../components/layout/PageLayout';
import { StaggeredList, Skeleton, ScaleIn } from '../../components/animations';

// Admin Settings Page
// NGO Administrator - Settings management for the organisation

export function AdminSettingsPage() {
  // Navigation items for Admin sidebar
  const adminNavigationItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin-organisations', label: 'Organisations', icon: 'corporate_fare' },
    { path: '/admin-users', label: 'Users', icon: 'group' },
    { path: '/admin-programmes', label: 'Programmes', icon: 'folder_open' },
    { path: '/field-submissions', label: 'Activities', icon: 'fact_check' },
    { path: '/admin-assignments', label: 'Assignments', icon: 'assignment_ind' },
    { path: '/finance-contributions', label: 'Contributions', icon: 'savings' },
    { path: '/finance-dashboard', label: 'Fund Management', icon: 'account_balance_wallet' },
    { path: '/admin-org-profile', label: 'Partners', icon: 'handshake' },
    { path: '/verifier-dashboard', label: 'Compliance', icon: 'verified_user' },
    { path: '/admin-documents', label: 'Documents', icon: 'description' },
    { path: '/finance-transfers', label: 'Disbursements', icon: 'swap_horiz' },
    { path: '/public-ledger', label: 'Ledger', icon: 'receipt_long' },
    { path: '/admin-analytics', label: 'Analytics', icon: 'analytics' },
    { path: '/admin-settings', label: 'Settings', icon: 'settings' },
  ];

  // Breadcrumbs for header
  const breadcrumbs = [
    { label: 'Admin', href: '/admin-dashboard' },
    { label: 'Settings' },
  ];

  const [activeTab, setActiveTab] = useState('general');
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settings, setSettings] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form state for each tab
  const [generalForm, setGeneralForm] = useState({
    orgName: 'Sahyadri Rural Trust',
    orgCode: 'SRT-001',
    orgType: 'NGO',
    registrationNumber: 'MH/2025/001234',
    panNumber: 'AAATS1234F',
    gstin: '27AAATS1234F1Z5',
    fcrNumber: 'FCR-2025-001234',
    address: 'Plot 42, Sector 12, Kharghar',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    pincode: '410210',
    country: 'India',
    phone: '+91 22 2774 1234',
    email: 'contact@sahyadritrust.org',
    website: 'https://sahyadritrust.org',
  });

  const [notificationForm, setNotificationForm] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    activityReminders: true,
    complianceAlerts: true,
    fundAlerts: true,
    weeklyDigest: true,
    monthlyReport: false,
  });

  const [securityForm, setSecurityForm] = useState({
    sessionTimeout: 30,
    passwordExpiry: 90,
    requireMfa: false,
    allowedIpRanges: '',
    maxLoginAttempts: 5,
    lockoutDuration: 15,
  });

  const [integrationForm, setIntegrationForm] = useState({
    imagekitPublicKey: '',
    imagekitPrivateKey: '',
    imagekitUrlEndpoint: '',
    razorpayKeyId: '',
    razorpayKeySecret: '',
    smsProvider: 'twilio',
    twilioAccountSid: '',
    twilioAuthToken: '',
    twilioFromNumber: '',
  });

  useEffect(() => {
    // Simulate loading settings
    setTimeout(() => {
      setSettingsLoading(false);
    }, 500);
  }, []);

  const handleSave = async (tab) => {
    setSaving(true);
    setSaveSuccess(false);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const tabs = [
    { id: 'general', label: 'General', icon: 'settings' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'security', label: 'Security', icon: 'security' },
    { id: 'integrations', label: 'Integrations', icon: 'extension' },
  ];

  if (settingsLoading) {
    return (
      <PageLayout
        navigationItems={adminNavigationItems}
        activeRoute="/admin-settings"
        pageTitle="Platform Settings"
        pageDescription="Configure organisation settings, notifications, security, and integrations."
        breadcrumbs={breadcrumbs}
      >
        <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
          <ScaleIn duration={400} delay={50}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div>
                <h1 className="font-headline text-headline-lg text-umber">Platform Settings</h1>
                <p className="font-body text-body-md text-on-surface-variant">Configure organisation settings, notifications, security, and integrations.</p>
              </div>
            </div>
            <div className="p-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md flex flex-col items-center justify-center min-h-[200px]">
              <Skeleton width="48px" height="48px" radius="full" className="mx-auto mb-4" />
              <p className="font-body text-body-md text-on-surface-variant">Loading settings...</p>
            </div>
          </ScaleIn>
        </main>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      navigationItems={adminNavigationItems}
      activeRoute="/admin-settings"
      pageTitle="Platform Settings"
      pageDescription="Configure organisation settings, notifications, security, and integrations."
      breadcrumbs={breadcrumbs}
      headerActions={
        <button
          type="button"
          className="inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors shadow-sm cursor-pointer self-start"
          onClick={() => handleSave(activeTab)}
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="animate-spin material-symbols-outlined text-[18px]" aria-hidden="true">sync</span>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">save</span>
              <span>Save Changes</span>
            </>
          )}
        </button>
      }
    >
      <main className="flex-1 p-gutter-md md:p-gutter-lg max-w-7xl w-full mx-auto flex flex-col gap-gutter-lg">
        {/* Tab Navigation */}
        <nav className="bg-surface-container-lowest border border-outline-variant rounded-md p-1 shadow-sm flex gap-1" role="tablist" aria-label="Settings sections">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{ animationDelay: `${index * 60}ms` }}
              className={`animate-slide-up flex items-center gap-2 px-gutter-md py-2.5 rounded-md font-label text-label-md transition-colors ${
                activeTab === tab.id
                  ? 'bg-primary text-on-primary'
                  : 'text-umber-container/85 hover:bg-umber-hover hover:text-on-umber'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Save Success Toast */}
        {saveSuccess && (
          <div className="fixed bottom-6 right-6 z-50 animate-slide-up bg-success-container text-on-success-container px-gutter-lg py-3 rounded-lg shadow-lg flex items-center gap-2" role="alert">
            <span className="material-symbols-outlined" aria-hidden="true">check_circle</span>
            <span className="font-label text-label-md">Settings saved successfully</span>
          </div>
        )}

        {/* Tab Panels */}
        <StaggeredList stagger={70}>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-sm overflow-hidden" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>

          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-primary">business</span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-umber">Organisation Details</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Basic information about your organisation</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="space-y-2">
                  <label htmlFor="org-name" className="block font-label text-label-sm text-umber">Organisation Name *</label>
                  <input
                    type="text"
                    id="org-name"
                    value={generalForm.orgName}
                    onChange={(e) => setGeneralForm({...generalForm, orgName: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="org-code" className="block font-label text-label-sm text-umber">Organisation Code *</label>
                  <input
                    type="text"
                    id="org-code"
                    value={generalForm.orgCode}
                    onChange={(e) => setGeneralForm({...generalForm, orgCode: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="org-type" className="block font-label text-label-sm text-umber">Organisation Type *</label>
                  <select
                    id="org-type"
                    value={generalForm.orgType}
                    onChange={(e) => setGeneralForm({...generalForm, orgType: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="NGO">NGO</option>
                    <option value="TRUST">Trust</option>
                    <option value="SOCIETY">Society</option>
                    <option value="SECTION8">Section 8 Company</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="registration-number" className="block font-label text-label-sm text-umber">Registration Number *</label>
                  <input
                    type="text"
                    id="registration-number"
                    value={generalForm.registrationNumber}
                    onChange={(e) => setGeneralForm({...generalForm, registrationNumber: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="pan-number" className="block font-label text-label-sm text-umber">PAN Number</label>
                  <input
                    type="text"
                    id="pan-number"
                    value={generalForm.panNumber}
                    onChange={(e) => setGeneralForm({...generalForm, panNumber: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="AAATS1234F"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="gstin" className="block font-label text-label-sm text-umber">GSTIN</label>
                  <input
                    type="text"
                    id="gstin"
                    value={generalForm.gstin}
                    onChange={(e) => setGeneralForm({...generalForm, gstin: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="27AAATS1234F1Z5"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="fcr-number" className="block font-label text-label-sm text-umber">FCRA Number</label>
                  <input
                    type="text"
                    id="fcr-number"
                    value={generalForm.fcrNumber}
                    onChange={(e) => setGeneralForm({...generalForm, fcrNumber: e.target.value})}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    placeholder="FCR-2025-001234"
                  />
                </div>
              </div>

              <div className="border-t border-outline-variant pt-gutter-lg">
                <h4 className="font-title text-title-sm text-umber mb-4">Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="space-y-2">
                    <label htmlFor="address" className="block font-label text-label-sm text-umber">Address</label>
                    <input
                      type="text"
                      id="address"
                      value={generalForm.address}
                      onChange={(e) => setGeneralForm({...generalForm, address: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="city" className="block font-label text-label-sm text-umber">City</label>
                    <input
                      type="text"
                      id="city"
                      value={generalForm.city}
                      onChange={(e) => setGeneralForm({...generalForm, city: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="state" className="block font-label text-label-sm text-umber">State</label>
                    <input
                      type="text"
                      id="state"
                      value={generalForm.state}
                      onChange={(e) => setGeneralForm({...generalForm, state: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="pincode" className="block font-label text-label-sm text-umber">Pincode</label>
                    <input
                      type="text"
                      id="pincode"
                      value={generalForm.pincode}
                      onChange={(e) => setGeneralForm({...generalForm, pincode: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="country" className="block font-label text-label-sm text-umber">Country</label>
                    <input
                      type="text"
                      id="country"
                      value={generalForm.country}
                      onChange={(e) => setGeneralForm({...generalForm, country: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="phone" className="block font-label text-label-sm text-umber">Phone</label>
                    <input
                      type="tel"
                      id="phone"
                      value={generalForm.phone}
                      onChange={(e) => setGeneralForm({...generalForm, phone: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="block font-label text-label-sm text-umber">Email</label>
                    <input
                      type="email"
                      id="email"
                      value={generalForm.email}
                      onChange={(e) => setGeneralForm({...generalForm, email: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="website" className="block font-label text-label-sm text-umber">Website</label>
                    <input
                      type="url"
                      id="website"
                      value={generalForm.website}
                      onChange={(e) => setGeneralForm({...generalForm, website: e.target.value})}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-primary">notifications_active</span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-umber">Notification Preferences</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Configure how and when you receive notifications</p>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                  { key: 'smsNotifications', label: 'SMS Notifications', description: 'Receive notifications via SMS' },
                  { key: 'pushNotifications', label: 'Push Notifications', description: 'Receive browser push notifications' },
                  { key: 'activityReminders', label: 'Activity Reminders', description: 'Reminders for pending activities and submissions' },
                  { key: 'complianceAlerts', label: 'Compliance Alerts', description: 'Alerts for compliance deadlines and requirements' },
                  { key: 'fundAlerts', label: 'Fund Alerts', description: 'Notifications for fund receipts and disbursements' },
                  { key: 'weeklyDigest', label: 'Weekly Digest', description: 'Weekly summary of activities and metrics' },
                  { key: 'monthlyReport', label: 'Monthly Report', description: 'Monthly detailed report via email' },
                ].map((item, index) => (
                  <div key={item.key} className="animate-slide-up flex items-center justify-between p-4 bg-surface-container border border-outline-variant rounded-lg" style={{ animationDelay: `${index * 50}ms` }}>
                    <div className="flex-1">
                      <p className="font-body text-body-md text-umber">{item.label}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">{item.description}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notificationForm[item.key]}
                        onChange={(e) => setNotificationForm({...notificationForm, [item.key]: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-surface-container-high peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-primary">security</span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-umber">Security Settings</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Configure authentication and access control policies</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="space-y-2">
                  <label htmlFor="session-timeout" className="block font-label text-label-sm text-umber">Session Timeout (minutes)</label>
                  <input
                    type="number"
                    id="session-timeout"
                    value={securityForm.sessionTimeout}
                    onChange={(e) => setSecurityForm({...securityForm, sessionTimeout: parseInt(e.target.value) || 0})}
                    min="5"
                    max="480"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="password-expiry" className="block font-label text-label-sm text-umber">Password Expiry (days)</label>
                  <input
                    type="number"
                    id="password-expiry"
                    value={securityForm.passwordExpiry}
                    onChange={(e) => setSecurityForm({...securityForm, passwordExpiry: parseInt(e.target.value) || 0})}
                    min="30"
                    max="365"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="max-login-attempts" className="block font-label text-label-sm text-umber">Max Login Attempts</label>
                  <input
                    type="number"
                    id="max-login-attempts"
                    value={securityForm.maxLoginAttempts}
                    onChange={(e) => setSecurityForm({...securityForm, maxLoginAttempts: parseInt(e.target.value) || 0})}
                    min="3"
                    max="10"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="lockout-duration" className="block font-label text-label-sm text-umber">Lockout Duration (minutes)</label>
                  <input
                    type="number"
                    id="lockout-duration"
                    value={securityForm.lockoutDuration}
                    onChange={(e) => setSecurityForm({...securityForm, lockoutDuration: parseInt(e.target.value) || 0})}
                    min="5"
                    max="60"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              <div className="border-t border-outline-variant pt-gutter-lg">
                <h4 className="font-title text-title-sm text-umber mb-4">Advanced Security</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-surface-container border border-outline-variant rounded-lg">
                    <div>
                      <p className="font-body text-body-md text-umber">Require Multi-Factor Authentication</p>
                      <p className="font-body text-body-sm text-on-surface-variant">Enforce MFA for all organisation users</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={securityForm.requireMfa}
                        onChange={(e) => setSecurityForm({...securityForm, requireMfa: e.target.checked})}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-surface-container-high peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="allowed-ip-ranges" className="block font-label text-label-sm text-umber">Allowed IP Ranges (CIDR)</label>
                    <textarea
                      id="allowed-ip-ranges"
                      value={securityForm.allowedIpRanges}
                      onChange={(e) => setSecurityForm({...securityForm, allowedIpRanges: e.target.value})}
                      rows={3}
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      placeholder="192.168.1.0/24, 10.0.0.0/8 (one per line)"
                    />
                    <p className="font-body text-body-sm text-on-surface-variant">Restrict access to specific IP ranges. Leave empty to allow all.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Settings */}
          {activeTab === 'integrations' && (
            <div className="p-gutter-lg space-y-gutter-lg">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg border border-primary/20">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[24px] text-primary">integration_instructions</span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-umber">Third-Party Integrations</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Configure external service connections</p>
                </div>
              </div>

              <div className="space-y-gutter-lg">
                <div className="p-4 bg-surface-container border border-outline-variant rounded-lg">
                  <h4 className="font-title text-title-sm text-umber mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">image</span>
                    ImageKit (File Storage)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="space-y-2">
                      <label htmlFor="imagekit-public-key" className="block font-label text-label-sm text-umber">Public Key</label>
                      <input
                        type="text"
                        id="imagekit-public-key"
                        value={integrationForm.imagekitPublicKey}
                        onChange={(e) => setIntegrationForm({...integrationForm, imagekitPublicKey: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="public_xxxxxxxxxxxx"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="imagekit-private-key" className="block font-label text-label-sm text-umber">Private Key</label>
                      <input
                        type="password"
                        id="imagekit-private-key"
                        value={integrationForm.imagekitPrivateKey}
                        onChange={(e) => setIntegrationForm({...integrationForm, imagekitPrivateKey: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="private_xxxxxxxxxxxx"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label htmlFor="imagekit-url-endpoint" className="block font-label text-label-sm text-umber">URL Endpoint</label>
                      <input
                        type="url"
                        id="imagekit-url-endpoint"
                        value={integrationForm.imagekitUrlEndpoint}
                        onChange={(e) => setIntegrationForm({...integrationForm, imagekitUrlEndpoint: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="https://ik.imagekit.io/your_id"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface-container border border-outline-variant rounded-lg">
                  <h4 className="font-title text-title-sm text-umber mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-success">account_balance_wallet</span>
                    Razorpay (Payments)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="space-y-2">
                      <label htmlFor="razorpay-key-id" className="block font-label text-label-sm text-umber">Key ID</label>
                      <input
                        type="text"
                        id="razorpay-key-id"
                        value={integrationForm.razorpayKeyId}
                        onChange={(e) => setIntegrationForm({...integrationForm, razorpayKeyId: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="rzp_live_xxxxxxxxxxxx"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="razorpay-key-secret" className="block font-label text-label-sm text-umber">Key Secret</label>
                      <input
                        type="password"
                        id="razorpay-key-secret"
                        value={integrationForm.razorpayKeySecret}
                        onChange={(e) => setIntegrationForm({...integrationForm, razorpayKeySecret: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="xxxxxxxxxxxxxxxxxxxxxxxx"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface-container border border-outline-variant rounded-lg">
                  <h4 className="font-title text-title-sm text-umber mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-tertiary">sms</span>
                    SMS Provider
                  </h4>
                  <div className="space-y-2">
                    <label htmlFor="sms-provider" className="block font-label text-label-sm text-umber">Provider</label>
                    <select
                      id="sms-provider"
                      value={integrationForm.smsProvider}
                      onChange={(e) => setIntegrationForm({...integrationForm, smsProvider: e.target.value})}
                      className="w-full md:w-64 px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="twilio">Twilio</option>
                      <option value="msg91">MSG91</option>
                      <option value="gupshup">Gupshup</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md mt-4">
                    <div className="space-y-2">
                      <label htmlFor="twilio-sid" className="block font-label text-label-sm text-umber">Account SID</label>
                      <input
                        type="text"
                        id="twilio-sid"
                        value={integrationForm.twilioAccountSid}
                        onChange={(e) => setIntegrationForm({...integrationForm, twilioAccountSid: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="twilio-token" className="block font-label text-label-sm text-umber">Auth Token</label>
                      <input
                        type="password"
                        id="twilio-token"
                        value={integrationForm.twilioAuthToken}
                        onChange={(e) => setIntegrationForm({...integrationForm, twilioAuthToken: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="twilio-from" className="block font-label text-label-sm text-umber">From Number</label>
                      <input
                        type="tel"
                        id="twilio-from"
                        value={integrationForm.twilioFromNumber}
                        onChange={(e) => setIntegrationForm({...integrationForm, twilioFromNumber: e.target.value})}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        placeholder="+1xxxxxxxxxx"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        </StaggeredList>
      </main>
    </PageLayout>
  );
}

export default AdminSettingsPage;
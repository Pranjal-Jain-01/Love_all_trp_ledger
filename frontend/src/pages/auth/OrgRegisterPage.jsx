import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';
import { organisationService } from '../../services';
import { validateForm } from '../../utils/validation';
import { required, email, url } from '../../utils/validation';
import { SlideUp, ScaleIn } from '../../components/animations';

// Organisation Registration Page - Public Onboarding Flow
// Step 1 of 3: Organisation Registration & Profile Setup

export function OrgRegisterPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const initialForm = {
    legalName: '',
    displayName: '',
    orgType: 'Implementing Partner NGO',
    legalForm: 'Public Charitable Trust',
    statutoryNumber: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pin: '',
    website: '',
  };
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const validation = validateForm(form, {
      legalName: [required],
      email: [required, email],
      address: [required],
      city: [required],
      state: [required],
      pin: [required],
      website: [url],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    if (submitting) return; // duplicate-submission guard

    setSubmitting(true);
    try {
      await organisationService.create({
        name: form.legalName,
        displayName: form.displayName,
        type: form.orgType,
        legalForm: form.legalForm,
        registrationNumber: form.statutoryNumber,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        state: form.state,
        pin: form.pin,
        website: form.website,
      });
      setMessageType('success');
      setMessage('Organisation registered successfully. Proceeding to document upload...');
      // Navigate to the document upload step only after the server confirms registration.
      setTimeout(() => navigate(routes.auth.docUpload), 800);
    } catch (err) {
      setMessageType('error');
      setMessage(err.message || 'Registration failed. Please correct the errors and try again.');
      // Preserve form input after failure — do not reset.
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  const renderField = ({ id, label, type = 'text', name, value, placeholder, required: isRequired }) => (
    <label key={id} className="flex flex-col gap-gutter-xs">
      <span className={`font-label text-label-lg text-on-surface ${isRequired ? 'text-primary' : ''}`}>
        {label}
        {isRequired && <span className="text-primary ml-0.5">*</span>}
      </span>
      <input
        id={id}
        type={type}
        name={name}
        value={value}
        onChange={(e) => handleChange(name, e.target.value)}
        placeholder={placeholder}
        className={`w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface ${errors[name] ? 'border-error text-error' : ''} focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20`}
        disabled={submitting}
      />
      {errors[name] && <span className="error-message text-body-sm text-error">{errors[name]}</span>}
    </label>
  );

  return (
    <SlideUp duration={500} delay={60}>
    <div className="min-h-[1024px] flex flex-col bg-surface text-on-surface font-body antialiased">
      {/* Top Header - Public Onboarding Style */}
      <header className="bg-surface-container-lowest border-b border-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
        <a href="/" className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-md bg-umber flex items-center justify-center shrink-0" aria-hidden="true">
            <span className="material-symbols-outlined text-[20px] text-on-umber">account_balance</span>
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-umber">LoveAll Transparency Ledger</span>
            <span className="font-label text-label-md text-on-surface-variant">ASIP · Atria Foundation Onboarding</span>
          </div>
        </a>
        <div className="flex items-center gap-gutter-md">
          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-md">
            SIMULATED ONBOARDING
          </span>
          <a href="/" className="font-label text-label-md text-primary hover:underline" onClick={(e) => { e.preventDefault(); handleCancel(); }}>
            Back to Sign In
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Onboarding Stepper */}
        <nav aria-label="Onboarding steps" className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md shadow-sm">
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <li className="flex items-center gap-gutter-sm">
              <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md shrink-0">1</span>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-umber">Organisation Registration</span>
                <span className="font-body text-body-sm text-primary">In Progress</span>
              </div>
            </li>
            <li className="flex items-center gap-gutter-sm">
              <span className="w-7 h-7 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-label text-label-md shrink-0">2</span>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface-variant">Certificate Upload</span>
                <span className="font-body text-body-sm text-on-surface-variant">Statutory Documents</span>
              </div>
            </li>
            <li className="flex items-center gap-gutter-sm">
              <span className="w-7 h-7 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center font-label text-label-md shrink-0">3</span>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface-variant">ASIP Compliance Review</span>
                <span className="font-body text-body-sm text-on-surface-variant">Manual Verification</span>
              </div>
            </li>
          </ol>
        </nav>

        {message && (
          <div className={`p-gutter-md rounded-md border ${messageType === 'success' ? 'bg-success-container/10 border-success/30 text-on-success-container' : 'bg-error-container/10 border-error/30 text-on-error-container'}`}>
            {message}
          </div>
        )}

        {/* Main Form Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <h1 className="font-headline text-headline-lg text-umber">Organisation Registration &amp; Profile Setup</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Provide your legal registration details and official contact address. Submitting this profile prepares your organisation for certificate verification.
            </p>
          </div>

          <ScaleIn duration={400} delay={50}>
          <form id="org-register-form" className="flex flex-col gap-gutter-lg" noValidate onSubmit={handleSubmit}>
            {/* Section 1: Legal Identity */}
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-umber">Legal Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {renderField({
                  id: 'legal-name', label: 'Legal Organisation Name', name: 'legalName', value: form.legalName,
                  placeholder: 'e.g. Sahyadri Rural Development Trust', required: true,
                })}
                {renderField({
                  id: 'display-name', label: 'Display Name', name: 'displayName', value: form.displayName,
                  placeholder: 'e.g. Sahyadri Rural Trust',
                })}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Organisation Type</span>
                  <select
                    name="orgType"
                    value={form.orgType}
                    onChange={(e) => handleChange('orgType', e.target.value)}
                    disabled={submitting}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Implementing Partner NGO</option>
                    <option>Grantmaking Foundation</option>
                    <option>Field Consortium</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Legal Form</span>
                  <select
                    name="legalForm"
                    value={form.legalForm}
                    onChange={(e) => handleChange('legalForm', e.target.value)}
                    disabled={submitting}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Public Charitable Trust</option>
                    <option>Registered Society</option>
                    <option>Section 8 Company</option>
                  </select>
                </label>
                {renderField({
                  id: 'statutory-number', label: 'Statutory Registration Number', name: 'statutoryNumber', value: form.statutoryNumber,
                  placeholder: 'e.g. REG-2019-88412',
                })}
              </div>
            </section>

            {/* Section 2: Official Contact & Address */}
            <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-outline-variant">
              <h2 className="font-title text-title-md text-umber">Official Contact &amp; Registered Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {renderField({
                  id: 'email', label: 'Official Email', type: 'email', name: 'email', value: form.email,
                  placeholder: 'compliance@organisation.org', required: true,
                })}
                {renderField({
                  id: 'phone', label: 'Phone', type: 'tel', name: 'phone', value: form.phone,
                  placeholder: '+91 20 0000 0142',
                })}
                {renderField({
                  id: 'address', label: 'Registered Address', name: 'address', value: form.address,
                  placeholder: 'Street & building', required: true,
                })}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md md:col-span-2">
                  {renderField({
                    id: 'city', label: 'City', name: 'city', value: form.city, placeholder: 'Pune', required: true,
                  })}
                  {renderField({
                    id: 'state', label: 'State', name: 'state', value: form.state, placeholder: 'Maharashtra', required: true,
                  })}
                  {renderField({
                    id: 'pin', label: 'PIN Code', name: 'pin', value: form.pin, placeholder: '411004', required: true,
                  })}
                </div>
                {renderField({
                  id: 'website', label: 'Official Website', type: 'url', name: 'website', value: form.website,
                  placeholder: 'https://organisation.org',
                })}
              </div>
            </section>

            {/* Form Actions */}
            <div className="pt-gutter-md border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
              <button
                type="button"
                onClick={handleCancel}
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {submitting ? 'Registering...' : 'Save &amp; Continue to Certificates'}
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </form>
          </ScaleIn>
        </div>
      </main>
    </div>
    </SlideUp>
  );
}

export default OrgRegisterPage;

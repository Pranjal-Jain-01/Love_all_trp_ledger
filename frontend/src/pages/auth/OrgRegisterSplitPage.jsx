import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';
import { organisationService } from '../../services';
import { validateForm } from '../../utils/validation';
import { required, email, url } from '../../utils/validation';
import { SlideUp, ScaleIn } from '../../components/animations';

// Organisation Registration - Split Editorial Layout
// Public onboarding flow with left editorial panel and right form

export function OrgRegisterSplitPage() {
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
      setTimeout(() => navigate(routes.auth.docUpload), 800);
    } catch (err) {
      setMessageType('error');
      setMessage(err.message || 'Registration failed. Please correct the errors and try again.');
      // Preserve form input after failure — do not reset.
    } finally {
      setSubmitting(false);
    }
  };

  const handleDiscard = (e) => {
    e.preventDefault();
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
        className={`w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface ${errors[name] ? 'border-error text-error' : ''} focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20`}
        disabled={submitting}
      />
      {errors[name] && <span className="error-message text-body-sm text-error">{errors[name]}</span>}
    </label>
  );

  return (
    <SlideUp duration={500} delay={60}>
    <div className="min-h-[1024px] grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface font-body antialiased">
      {/* Left Editorial Deep Umber Panel */}
      <aside className="lg:col-span-5 bg-umber text-on-umber p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg min-h-[1024px]">
        <div className="flex flex-col gap-gutter-lg">
          <a href="/" className="flex items-center gap-gutter-sm self-start">
            <div className="w-9 h-9 rounded-md bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[20px] text-on-primary">account_balance</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-umber">LoveAll Ledger</span>
              <span className="font-mono text-mono-sm text-umber-container/75">ASIP · ATRIA FOUNDATION</span>
            </div>
          </a>

          <div className="rounded-lg overflow-hidden border border-umber-hover bg-umber-hover">
            <div className="w-full h-52 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="material-symbols-outlined text-[48px] text-primary/50" aria-hidden="true">groups</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-primary-container uppercase tracking-wider">Partner Accreditation · Step 01</span>
            <h2 className="font-headline text-headline-md text-on-umber text-balance">Join the Verified Civic Ledger</h2>
            <p className="font-body text-body-md text-umber-container/80 text-pretty">
              Establish your organisation's statutory identity to unlock ring-fenced grant pools, field activity reporting, and independent audit sign-offs.
            </p>
          </div>

          <nav aria-label="Onboarding steps" className="pt-gutter-sm border-t border-on-umber/15">
            <ol className="flex flex-col gap-gutter-md">
              <li className="flex items-start gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-mono text-mono-sm shrink-0 mt-0.5">01</span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-umber">Entity &amp; Charter Details</span>
                  <span className="font-body text-body-sm text-umber-container/75">Legal name, trust charter, and headquarters</span>
                </div>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-umber-hover text-umber-container flex items-center justify-center font-mono text-mono-sm shrink-0 mt-0.5">02</span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-umber-container/80">Statutory Certificates</span>
                  <span className="font-body text-body-sm text-umber-container/60">12A, 80G, and Darpan registration uploads</span>
                </div>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span className="w-7 h-7 rounded-full bg-umber-hover text-umber-container flex items-center justify-center font-mono text-mono-sm shrink-0 mt-0.5">03</span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-umber-container/80">Compliance Clearance</span>
                  <span className="font-body text-body-sm text-umber-container/60">Atria Foundation governance sign-off</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>

        <div className="pt-gutter-md border-t border-on-umber/15 flex items-center justify-between gap-gutter-sm">
          <span className="font-mono text-mono-sm text-umber-container/70">SIMULATED ONBOARDING</span>
          <a href="/" className="font-label text-label-md text-on-umber hover:underline" onClick={handleDiscard}>
            Return to Sign In
          </a>
        </div>
      </aside>

      {/* Right Registration Form Column */}
      <main className="lg:col-span-7 p-gutter-lg md:p-gutter-xl flex flex-col justify-center">
        <div className="max-w-2xl w-full mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
            <span className="font-mono text-mono-sm text-primary-hover uppercase tracking-wider">FORM ASIP-REG-01</span>
            <h1 className="font-headline text-headline-lg text-umber">Register Partner Organisation</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Enter your official trust or society credentials exactly as they appear on your statutory filings.
            </p>
          </div>

          {message && (
            <div className={`p-gutter-md rounded-md border ${messageType === 'success' ? 'bg-success-container/10 border-success/30 text-on-success-container' : 'bg-error-container/10 border-error/30 text-on-error-container'}`}>
              {message}
            </div>
          )}

          <ScaleIn duration={400} delay={50}>
          <form id="org-register-form" className="flex flex-col gap-gutter-lg" noValidate onSubmit={handleSubmit}>
            {/* Section 1 */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-umber">1. Statutory Charter &amp; Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {renderField({
                  id: 'legal-name', label: 'Registered Legal Name', name: 'legalName', value: form.legalName,
                  placeholder: 'e.g. Sahyadri Rural Development Trust', required: true,
                })}
                {renderField({
                  id: 'display-title', label: 'Public Display Title', name: 'displayName', value: form.displayName,
                  placeholder: 'e.g. Sahyadri Rural Trust',
                })}
                {renderField({
                  id: 'statutory-number', label: 'Statutory Filing Number', name: 'statutoryNumber', value: form.statutoryNumber,
                  placeholder: 'e.g. REG-2019-88412',
                })}
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Partner Category</span>
                  <select
                    name="orgType"
                    value={form.orgType}
                    onChange={(e) => handleChange('orgType', e.target.value)}
                    disabled={submitting}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Implementing Partner NGO</option>
                    <option>Grantmaking Foundation</option>
                    <option>Field Consortium</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Incorporation Structure</span>
                  <select
                    name="legalForm"
                    value={form.legalForm}
                    onChange={(e) => handleChange('legalForm', e.target.value)}
                    disabled={submitting}
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  >
                    <option>Public Charitable Trust</option>
                    <option>Registered Society</option>
                    <option>Section 8 Company</option>
                  </select>
                </label>
              </div>
            </section>

            {/* Section 2 */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-umber">2. Official Desk &amp; Headquarters</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {renderField({
                  id: 'email', label: 'Compliance Email', type: 'email', name: 'email', value: form.email,
                  placeholder: 'compliance@organisation.org', required: true,
                })}
                {renderField({
                  id: 'phone', label: 'Office Telephone', type: 'tel', name: 'phone', value: form.phone,
                  placeholder: '+91 20 0000 0142',
                })}
                {renderField({
                  id: 'address', label: 'Street &amp; Institutional Address', name: 'address', value: form.address,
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
                    id: 'pin', label: 'Postal PIN', name: 'pin', value: form.pin, placeholder: '411004', required: true,
                  })}
                </div>
                {renderField({
                  id: 'website', label: 'Public Web Portal', type: 'url', name: 'website', value: form.website,
                  placeholder: 'https://organisation.org',
                })}
              </div>
            </section>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md pt-gutter-xs">
              <a
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                onClick={handleDiscard}
              >
                Discard Draft
              </a>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {submitting ? 'Registering...' : 'Proceed to Document Upload'}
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

export default OrgRegisterSplitPage;

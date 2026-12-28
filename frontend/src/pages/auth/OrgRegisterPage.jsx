import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { SlideUp, ScaleIn } from '../../components/animations';

// Organisation Registration Page - Public Onboarding Flow
// Step 1 of 3: Organisation Registration & Profile Setup

export function OrgRegisterPage() {
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuccess(true);
    // In real app: submit form data, then navigate to /doc-upload
    // navigate('/doc-upload');
  };

  const handleCancel = () => {
    // Navigate back to login
    // navigate('/');
  };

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
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Legal Organisation Name</span>
                  <input
                    type="text"
                    defaultValue="Sahyadri Rural Development Trust (SIMULATED)"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Display Name</span>
                  <input
                    type="text"
                    defaultValue="Sahyadri Rural Trust"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Organisation Type</span>
                  <select className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                    <option>Implementing Partner NGO</option>
                    <option>Grantmaking Foundation</option>
                    <option>Field Consortium</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Legal Form</span>
                  <select className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                    <option>Public Charitable Trust</option>
                    <option>Registered Society</option>
                    <option>Section 8 Company</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Statutory Registration Number</span>
                  <input
                    type="text"
                    defaultValue="REG-SIM-2019-88412"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>
            </section>

            {/* Section 2: Official Contact & Address */}
            <section className="flex flex-col gap-gutter-md pt-gutter-md border-t border-outline-variant">
              <h2 className="font-title text-title-md text-umber">Official Contact &amp; Registered Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Official Email</span>
                  <input
                    type="email"
                    defaultValue="compliance@sahyadritrust.org.sim"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Phone</span>
                  <input
                    type="tel"
                    defaultValue="+91 20 0000 0142 (SIMULATED)"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Registered Address</span>
                  <input
                    type="text"
                    defaultValue="Plot 14, Civic Institutional Enclave, Karve Road"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md md:col-span-2">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">City</span>
                    <input
                      type="text"
                      defaultValue="Pune"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">State</span>
                    <input
                      type="text"
                      defaultValue="Maharashtra"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">PIN Code</span>
                    <input
                      type="text"
                      defaultValue="411004"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Official Website</span>
                  <input
                    type="url"
                    defaultValue="https://sahyadritrust.org.sim"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>
            </section>

            {/* Form Actions */}
            <div className="pt-gutter-md border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
              <a
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
                onClick={(e) => { e.preventDefault(); handleCancel(); }}
              >
                Cancel
              </a>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors shadow-sm"
              >
                <span>Save &amp; Continue to Certificates</span>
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
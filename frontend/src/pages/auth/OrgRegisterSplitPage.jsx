import { useState } from 'react';
import { SlideUp, ScaleIn } from '../../components/animations';

// Organisation Registration - Split Editorial Layout
// Public onboarding flow with left editorial panel and right form

export function OrgRegisterSplitPage() {
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuccess(true);
    // In real app: submit form data, then navigate to /doc-upload
    // navigate('/doc-upload');
  };

  const handleDiscard = (e) => {
    e.preventDefault();
    // Navigate back to login
    // navigate('/');
  };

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
            {/* Using gradient instead of external image for reliability */}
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

          {/* Vertical 3-Step Roadmap */}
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

          <ScaleIn duration={400} delay={50}>
          <form id="org-register-form" className="flex flex-col gap-gutter-lg" noValidate onSubmit={handleSubmit}>
            {/* Section 1 */}
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-umber">1. Statutory Charter &amp; Identity</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Registered Legal Name</span>
                  <input
                    type="text"
                    defaultValue="Sahyadri Rural Development Trust (SIMULATED)"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Public Display Title</span>
                  <input
                    type="text"
                    defaultValue="Sahyadri Rural Trust"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Statutory Filing Number</span>
                  <input
                    type="text"
                    defaultValue="REG-SIM-2019-88412"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Partner Category</span>
                  <select className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
                    <option>Implementing Partner NGO</option>
                    <option>Grantmaking Foundation</option>
                    <option>Field Consortium</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Incorporation Structure</span>
                  <select className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20">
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
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Compliance Email</span>
                  <input
                    type="email"
                    defaultValue="compliance@sahyadritrust.org.sim"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Office Telephone</span>
                  <input
                    type="tel"
                    defaultValue="+91 20 0000 0142 (SIMULATED)"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Street &amp; Institutional Address</span>
                  <input
                    type="text"
                    defaultValue="Plot 14, Civic Institutional Enclave, Karve Road"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md md:col-span-2">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">City</span>
                    <input
                      type="text"
                      defaultValue="Pune"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">State</span>
                    <input
                      type="text"
                      defaultValue="Maharashtra"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Postal PIN</span>
                    <input
                      type="text"
                      defaultValue="411004"
                      className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-gutter-xs md:col-span-2">
                  <span className="font-label text-label-lg text-on-surface">Public Web Portal</span>
                  <input
                    type="url"
                    defaultValue="https://sahyadritrust.org.sim"
                    className="w-full px-gutter-md py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>
            </section>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-md pt-gutter-xs">
              <a
                href="/"
                className="w-full sm:w-auto inline-flex items-center justify-center px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
                onClick={handleDiscard}
              >
                Discard Draft
              </a>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors shadow-sm"
              >
                <span>Proceed to Document Upload</span>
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
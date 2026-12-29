import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/auth/auth.service';
import { useAuth } from '../../context/AuthContext';
import { SlideUp, ScaleIn } from '../../components/animations';

export function FieldworkLoginPage() {
  const navigate = useNavigate();
  const { setUser, setSelectedRole: setRole } = useAuth();
  const [orgCode, setOrgCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const orgCodeRef = useRef(null);
  const passwordRef = useRef(null);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowError(false);
    setShowSuccess(false);

    if (!orgCode.trim() || !password) {
      setShowError(true);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await authService.loginNgo({
        ngoid: orgCode.trim(),
        password,
      });
      const userData = response.user;

      // Map backend role to frontend role
      const backendToFrontendRole = {
        ORG_ADMIN: 'ngo_admin',
        FINANCE_OFFICER: 'finance_officer',
        PROGRAMME_MANAGER: 'programme_manager',
        SUPERVISOR: 'supervisor',
        FIELD_WORKER: 'field_worker',
        USER: 'ngo_admin',
      };
      const actualUserRole = backendToFrontendRole[userData?.role] || 'ngo_admin';

      // Field portal is only for field workers
      if (actualUserRole !== 'field_worker') {
        setShowError(true);
        setErrorMessage('This account is not registered as a field worker.');
        setIsSubmitting(false);
        return;
      }

      // Populate AuthContext with real user data so the dashboard
      // can load without re-fetching /auth/profile (avoids a 401
      // if initAuth already ran with no token on mount).
      setUser({
        id: userData?.id,
        name: userData?.username || userData?.email || 'Field Worker',
        email: userData?.email || '',
        role: actualUserRole,
        organisation: 'Field Partner',
        initials: (userData?.username || 'FW').slice(0, 2).toUpperCase(),
      });
      setRole(actualUserRole);

      setShowSuccess(true);
      setTimeout(() => {
        navigate('/field-dashboard');
      }, 800);
    } catch (err) {
      setShowError(true);
      setErrorMessage(err.message || 'Organisation Code or passphrase not recognised. Please check your entry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (orgCodeRef.current) {
      orgCodeRef.current.focus();
    }
  }, []);

  return (
    <SlideUp duration={500} delay={60}>
    <div className="relative min-h-screen flex flex-col lg:flex-row bg-umber text-cream font-body antialiased selection:bg-clay selection:text-white">
      {/* Full-bleed documentary photo backdrop with gradient overlay */}
      <img
        src="https://lh3.googleusercontent.com/aida/ALJJyrDMjiF_elvj_BacGb07nKI023alpriGZ9Vu93_UUnx-SdO9RFP635hor29AYbIUWJdWKRm2Z5G_DQZQCnM0pPyxN-xGo6wJyyMX2sWQnk4bfj5XKGsXdb-ZUZP7EnISSbolj-afqBF7TShptSiVet-EQ8EEwGR4ywDDDDvZuYTwkC-uDGQDVOnN6Qh6zblff2ShmpbDWVeH_F0OLE7Dh-mRyHPnKnUA1W4E3M434urItVquMGD7-QLxUt9pspxd1w"
        alt="Community solar and clean water infrastructure at golden hour"
        className="absolute inset-0 w-full h-full object-cover"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-umber/85 via-umber/55 to-umber/40" aria-hidden="true" />

      {/* Left Docked Login Card */}
      <main className="relative z-10 w-full lg:w-[480px] shrink-0 bg-cream text-umber p-6 md:p-10 flex flex-col justify-between gap-8 shadow-2xl">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-clay flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[20px] text-white">public</span>
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg text-umber leading-tight">LoveAll</span>
              <span className="font-body text-xs text-umber-muted">Field Operations Ledger</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sand-border/60 font-body text-xs font-semibold text-umber">Field Access</span>
        </header>

        <section className="flex flex-col gap-5 my-auto" aria-labelledby="login-heading">
          <div className="flex flex-col gap-1">
            <h2 id="login-heading" className="font-display font-bold text-3xl text-umber">Resume Stewardship</h2>
            <p className="font-body text-sm text-umber-muted">Log in to your programme ledger to record field disbursements.</p>
          </div>

          <ScaleIn duration={400} delay={50}>
          <div
            id="form-error-banner"
            role="alert"
            hidden={!showError}
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-atlas-error-bg border border-atlas-error-ink/25 text-atlas-error-ink"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">error</span>
            <p className="font-body text-sm flex-1">Organisation Code or passphrase not recognised. Please check your entry.</p>
          </div>
          </ScaleIn>

          <ScaleIn duration={400} delay={50}>
          <div
            id="form-success-banner"
            role="status"
            hidden={!showSuccess}
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-atlas-success-bg border border-atlas-success-ink/25 text-atlas-success-ink"
          >
            <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">check_circle</span>
            <p className="font-body text-sm flex-1">Access confirmed. Opening your field operations ledger...</p>
          </div>
          </ScaleIn>

          <ScaleIn duration={400} delay={50}>
          <form id="ngo-login-form" className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-1.5 group">
              <label htmlFor="ngo-id" className="font-body font-semibold text-sm text-umber">Organisation Code</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-umber-muted group-focus-within:text-clay absolute left-3.5 pointer-events-none" aria-hidden="true">corporate_fare</span>
                <input
                  ref={orgCodeRef}
                  id="ngo-id"
                  name="ngo_id"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your organisation code"
                  value={orgCode}
                  onChange={(e) => setOrgCode(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                />
              </div>
              <span id="ngo-id-error" role="alert" hidden={!!orgCode.trim()} className="font-body text-xs text-atlas-error-ink">Please enter your Organisation Code.</span>
            </div>

            <div className="flex flex-col gap-1.5 group">
              <label htmlFor="ngo-password" className="font-body font-semibold text-sm text-umber">Access Passphrase</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-umber-muted group-focus-within:text-clay absolute left-3.5 pointer-events-none" aria-hidden="true">lock</span>
                <input
                  ref={passwordRef}
                  id="ngo-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your passphrase"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3 rounded-xl bg-white border border-sand-border text-sm text-umber placeholder:text-umber-muted/60 focus:outline-none focus:border-clay focus:ring-2 focus:ring-clay/20"
                />
                <button
                  id="toggle-password-btn"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={togglePasswordVisibility}
                  className="absolute right-2.5 p-1.5 rounded-lg text-umber-muted hover:text-umber cursor-pointer"
                >
                  <span id="toggle-password-icon" className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              <span id="ngo-password-error" role="alert" hidden={!!password} className="font-body text-xs text-atlas-error-ink">Please enter your passphrase.</span>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-sand-border text-clay focus:ring-clay/25 cursor-pointer"
                />
                <span className="font-body text-sm text-umber-muted">Keep me signed in</span>
              </label>
              <a href="/forgot-password" className="font-body font-semibold text-sm text-clay hover:underline">Reset Passphrase</a>
            </div>

            <button
              id="sign-in-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-clay text-white font-body font-bold text-sm hover:bg-clay-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                id="sign-in-spinner"
                hidden={!isSubmitting}
                className="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              <span id="sign-in-label">{isSubmitting ? 'Verifying...' : 'Enter Programme Ledger'}</span>
            </button>
          </form>
          </ScaleIn>

          <div className="relative flex items-center py-1" role="separator">
            <div className="flex-grow border-t border-sand-border"></div>
            <span className="shrink-0 px-3 font-body font-semibold text-xs text-umber-muted uppercase tracking-wider">NEW PARTNER?</span>
            <div className="flex-grow border-t border-sand-border"></div>
          </div>

          <a
            href="/org-register"
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl border border-sand-border bg-white text-umber font-body font-semibold text-sm hover:bg-sand-border/40 transition-colors"
          >
            Enroll Your Organisation
          </a>
        </section>

        <footer className="flex items-center gap-2 pt-4 border-t border-sand-border">
          <span className="material-symbols-outlined text-[16px] text-clay" aria-hidden="true">shield_lock</span>
          <p className="font-body text-xs text-umber-muted">Verified access for accredited field partners.</p>
        </footer>
      </main>

      {/* Right Editorial Overlay */}
      <aside className="relative z-10 flex-1 p-6 md:p-12 lg:p-16 flex flex-col justify-end gap-6">
        <div className="max-w-xl flex flex-col gap-4">
          <h1 className="font-display font-bold text-3xl md:text-5xl text-white leading-tight text-balance">
            Accountability From the Ground Up.
          </h1>
          <p className="font-body text-base md:text-lg text-cream/90 text-pretty">
            Connecting rural field teams, grantmakers, and local communities with real-time expenditure and milestone proof.
          </p>
          <ul className="flex flex-wrap gap-3 pt-2" aria-label="Platform trust pillars">
            <li className="px-3.5 py-2 rounded-full bg-umber/80 border border-white/20 text-xs font-semibold text-cream flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-ochre" aria-hidden="true">gps_fixed</span>
              <span>Geo-Tagged Field Proofs</span>
            </li>
            <li className="px-3.5 py-2 rounded-full bg-umber/80 border border-white/20 text-xs font-semibold text-cream flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-ochre" aria-hidden="true">receipt_long</span>
              <span>Direct Beneficiary Ledgers</span>
            </li>
            <li className="px-3.5 py-2 rounded-full bg-umber/80 border border-white/20 text-xs font-semibold text-cream flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-ochre" aria-hidden="true">verified</span>
              <span>Independent Audit Trail</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
    </SlideUp>
  );
}

export default FieldworkLoginPage;
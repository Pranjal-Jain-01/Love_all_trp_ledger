import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ASIPLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [selectedRole, setSelectedRoleState] = useState('');
  const [email, setEmail] = useState('orgadmin@test.org');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const roles = [
    { value: 'ngo_admin', label: 'NGO Administrator — Org Admin (orgadmin@test.org)' },
    { value: 'finance_officer', label: 'Finance Officer' },
    { value: 'programme_manager', label: 'Programme Manager' },
    { value: 'supervisor', label: 'Supervisor (superadmin@loveall.org)' },
    { value: 'field_worker', label: 'Field Worker (fieldworker@test.org)' },
  ];

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    if (!email.trim() || !password) {
      setShowError(true);
      setErrorMessage('Please enter your email and password.');
      return;
    }

    // Validate workspace role is selected
    if (!selectedRole) {
      setShowError(true);
      setErrorMessage('Please select your workspace role. Each account is tied to a specific role.');
      return;
    }

    setShowError(false);
    setErrorMessage('');
    setIsLoading(true);

    try {
      // Call backend login API
      const response = await login({ email, password }, selectedRole);
      const userData = response.user;

      // Map backend role to frontend role
      const backendToFrontendRole = {
        'ORG_ADMIN': 'ngo_admin',
        'FINANCE_OFFICER': 'finance_officer',
        'PROGRAMME_MANAGER': 'programme_manager',
        'SUPERVISOR': 'supervisor',
        'FIELD_WORKER': 'field_worker',
        'USER': 'ngo_admin',
      };
      const actualUserRole = backendToFrontendRole[userData?.role] || 'ngo_admin';

      // SECURITY CHECK: Verify selected role matches actual user role
      if (selectedRole !== actualUserRole) {
        const roleLabels = {
          'ngo_admin': 'NGO Administrator',
          'finance_officer': 'Finance Officer',
          'programme_manager': 'Programme Manager',
          'supervisor': 'Supervisor',
          'field_worker': 'Field Worker',
        };
        const selectedLabel = roleLabels[selectedRole] || selectedRole;
        const actualLabel = roleLabels[actualUserRole] || actualUserRole;

        setShowError(true);
        setErrorMessage(
          `Access denied: This account is registered as "${actualLabel}". ` +
          `You selected "${selectedLabel}". ` +
          `Please select the correct workspace role for this account.`
        );
        setIsLoading(false);
        return;
      }

      // Navigate based on verified role
      const roleRoutes = {
        'ngo_admin': '/admin-dashboard',
        'finance_officer': '/finance-dashboard',
        'programme_manager': '/admin-programmes',
        'supervisor': '/supervisor-verification-queue',
        'field_worker': '/field-dashboard',
      };

      // If the user was sent here from a protected page (e.g. a reload), return them
      // to that page; otherwise go to their default role route.
      const returnTo = location.state?.from;
      navigate(returnTo || roleRoutes[actualUserRole] || '/admin-dashboard');
    } catch (err) {
      setShowError(true);
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (emailRef.current) {
      emailRef.current.focus();
    }
  }, []);

  return (
    <SlideUp duration={500} delay={60}>
    <div className="relative min-h-screen flex flex-col lg:flex-row bg-umber text-on-umber font-body antialiased selection:bg-primary selection:text-on-primary">
      {/* Full-bleed gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-umber/85 via-umber/55 to-umber/40" aria-hidden="true" />
      <img src="https://imgs.search.brave.com/hAS--8skAKkMfP7zIixV94tV-T2sx7JHIa95mo3XTSQ/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9pbWFn/ZXMuc3RvY2tjYWtl/LmNvbS9wdWJsaWMv/OC8yLzUvODI1NTY2/ZGQtMjk4ZS00ZGE0/LTgzNjAtODRmMTcx/MDJiZmRlX2xhcmdl/L3ZpbGxhZ2UtZ29s/ZGVuLWhvdXItc3Rv/Y2tjYWtlLmpwZw" class="absolute inset-0 w-full h-full object-cover" data-stitch-original-src="c48761ec9a9fe458===../../images/atlas_fieldwork_photo.jpg"></img>

      {/* Left Docked Warm Cream Login Card */}
      <main className="relative z-10 w-full lg:w-[480px] shrink-0 bg-surface text-on-surface p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg shadow-2xl">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center shrink-0" aria-hidden="true">
              <span className="material-symbols-outlined text-[20px] text-on-primary">account_balance</span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-umber leading-tight">LoveAll Ledger</span>
              <span className="font-body text-body-sm text-on-surface-variant">ASIP · Atria Foundation</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-surface-container-high font-label text-label-md text-umber">SIMULATED</span>
        </header>

        <section className="flex flex-col gap-gutter-md my-auto" aria-labelledby="login-heading">
          <div className="flex flex-col gap-1">
            <h2 id="login-heading" className="font-headline text-headline-lg text-umber">Sign In to Workspace</h2>
            <p className="font-body text-body-md text-on-surface-variant">Enter your credentials and select your active role workspace.</p>
          </div>

          <ScaleIn duration={400} delay={50}>
          <div
            id="login-error"
            role="alert"
            hidden={!showError}
            className="flex items-start gap-gutter-sm p-gutter-md rounded-md bg-error-container border border-error/25 text-on-error-container"
          >
            <span className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5" aria-hidden="true">error</span>
            <p className="font-body text-body-sm flex-1">{errorMessage || 'Please enter your official email or Employee ID and password.'}</p>
          </div>
          </ScaleIn>

          <ScaleIn duration={400} delay={50}>
          <form id="app-login-form" className="flex flex-col gap-gutter-md" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="role-select" className="font-label text-label-lg text-umber">Workspace Role</label>
              <select
                id="role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRoleState(e.target.value)}
                className="w-full px-gutter-md py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-umber focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                disabled={isLoading}
              >
                <option value="">Select your workspace role</option>
                {roles.map((role, index) => (
                  <option key={index} value={role.value}>{role.label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-gutter-xs group">
              <label htmlFor="login-email" className="font-label text-label-lg text-umber">Official Email or Employee ID</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-focus-within:text-primary absolute left-3.5 pointer-events-none" aria-hidden="true">badge</span>
                <input
                  ref={emailRef}
                  id="login-email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organisation.org"
                  className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-umber placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs group">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="font-label text-label-lg text-umber">Password</label>
                <a href="/forgot-password" className="font-label text-label-md text-primary hover:underline">Forgot password?</a>
              </div>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant group-focus-within:text-primary absolute left-3.5 pointer-events-none" aria-hidden="true">lock</span>
                <input
                  ref={passwordRef}
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-11 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-body-md text-umber placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                  autoComplete="current-password"
                />
                <button
                  id="toggle-pw-btn"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={togglePasswordVisibility}
                  className="absolute right-2.5 p-1.5 rounded text-on-surface-variant hover:text-umber cursor-pointer"
                >
                  <span id="toggle-pw-icon" className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? 'Signing in...' : 'Sign In to Workspace'}</span>
              {isLoading && (
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
              )}
              {!isLoading && <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>}
            </button>
          </form>
          </ScaleIn>

          <div className="relative flex items-center py-1" role="separator">
            <div className="flex-grow border-t border-outline-variant"></div>
            <span className="shrink-0 px-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider">NEW ORGANISATION?</span>
            <div className="flex-grow border-t border-outline-variant"></div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <a
              href="/org-register"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-md border border-outline-variant bg-surface-container-lowest text-umber font-label text-label-lg hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">domain_add</span>
              <span>Register Partner Organisation</span>
            </a>
            <a
              href="/doc-upload"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>
              <span>Continue Pending Certificate Upload</span>
            </a>
          </div>
        </section>

        <footer className="flex items-center gap-2 pt-gutter-md border-t border-outline-variant">
          <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">shield_lock</span>
          <p className="font-body text-body-sm text-on-surface-variant">Verified multi-role access for ASIP &amp; Atria Foundation partners.</p>
        </footer>
      </main>

      {/* Right Editorial Overlay */}
      <aside className="relative z-10 flex-1 p-gutter-lg md:p-gutter-xl lg:p-section flex flex-col justify-end gap-gutter-lg">
        <div className="max-w-xl flex flex-col gap-gutter-md">
          <h1 className="font-display text-display-md-mobile md:text-display-md text-on-primary text-balance">
            Accountability From the Ground Up.
          </h1>
          <p className="font-body text-body-lg text-on-umber/90 text-pretty">
            Connecting charitable contributions, statutory compliance, fund pools, field evidence, and independent audit trails in one unified ledger.
          </p>
          <ul className="flex flex-wrap gap-gutter-sm pt-gutter-xs" aria-label="Platform trust pillars">
            <li className="px-3.5 py-2 rounded-full bg-umber/85 border border-on-umber/20 font-label text-label-md text-on-umber flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-warning-container" aria-hidden="true">account_balance</span>
              <span>NGO &amp; Finance Workspaces</span>
            </li>
            <li className="px-3.5 py-2 rounded-full bg-umber/85 border border-on-umber/20 font-label text-label-md text-on-umber flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-warning-container" aria-hidden="true">gps_fixed</span>
              <span>Field Evidence &amp; Review</span>
            </li>
            <li className="px-3.5 py-2 rounded-full bg-umber/85 border border-on-umber/20 font-label text-label-md text-on-umber flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-warning-container" aria-hidden="true">verified</span>
              <span>Independent Audit Trail</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
    </SlideUp>
  );
}

export default ASIPLoginPage;
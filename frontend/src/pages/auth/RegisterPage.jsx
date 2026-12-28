// Register Page
// Mirrors backend auth register route

import { useState } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email, minLength, password, confirmPassword } from '../../utils/validation';
import { SlideUp, ScaleIn } from '../../components/animations';

export function RegisterPage() {
  const { register, loading: authLoading } = useAuthContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    organisationName: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      firstName: [required],
      lastName: [required],
      email: [required, email],
      password: [required, minLength(8), password],
      confirmPassword: [required, confirmPassword(formData.password)],
      organisationName: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        organisationName: formData.organisationName,
      });
      navigate(routes.auth.login);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
    <div className="auth-page register-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Create Account</h1>
            <p>Join Love All TRP Ledger</p>
          </div>

          {error && (
            <ScaleIn duration={400} delay={50}>
              <div className="alert alert-error">{error}</div>
            </ScaleIn>
          )}

          <ScaleIn duration={400} delay={50}>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className={errors.firstName ? 'error' : ''}
                  placeholder="John"
                  disabled={loading || authLoading}
                />
                {errors.firstName && <span className="error-message">{errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className={errors.lastName ? 'error' : ''}
                  placeholder="Doe"
                  disabled={loading || authLoading}
                />
                {errors.lastName && <span className="error-message">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? 'error' : ''}
                placeholder="you@example.com"
                disabled={loading || authLoading}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="organisationName">Organisation Name</label>
              <input
                type="text"
                id="organisationName"
                name="organisationName"
                value={formData.organisationName}
                onChange={handleChange}
                className={errors.organisationName ? 'error' : ''}
                placeholder="Your Organisation"
                disabled={loading || authLoading}
              />
              {errors.organisationName && <span className="error-message">{errors.organisationName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? 'error' : ''}
                placeholder="••••••••"
                disabled={loading || authLoading}
              />
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? 'error' : ''}
                placeholder="••••••••"
                disabled={loading || authLoading}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || authLoading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          </ScaleIn>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
              <a href={routes.auth.login}>Sign in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

export default RegisterPage;
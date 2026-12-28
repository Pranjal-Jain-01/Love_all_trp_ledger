// Login Page
// Mirrors backend auth login route

import { useState } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';
import { SlideUp, ScaleIn } from '../../components/animations';

export function LoginPage() {
  const { login, loading: authLoading } = useAuthContext();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      email: [required, email],
      password: [required],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      await login({ email: formData.email, password: formData.password });
      navigate(routes.organisation.list);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
    <div className="auth-page login-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome Back</h1>
            <p>Sign in to your account</p>
          </div>

          {error && (
            <ScaleIn duration={400} delay={50}>
              <div className="alert alert-error">{error}</div>
            </ScaleIn>
          )}

          <ScaleIn duration={400} delay={50}>
          <form onSubmit={handleSubmit} className="auth-form">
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

            <div className="form-group form-check">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
              />
              <label htmlFor="rememberMe">Remember me</label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading || authLoading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          </ScaleIn>

          <div className="auth-footer">
            <p>
              Don't have an account?{' '}
              <a href={routes.auth.register}>Create one</a>
            </p>
            <p>
              <a href={routes.auth.forgotPassword}>Forgot password?</a>
            </p>
          </div>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

export default LoginPage;
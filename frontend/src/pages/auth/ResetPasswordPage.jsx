// Reset Password Page
// Mirrors backend auth reset-password route

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { routes } from '../../routes';
import { confirmPassword, minLength, password, required, validateForm } from '../../utils/validation';
import { authService } from '../../services/auth/auth.service';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ResetPasswordPage() {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validation = validateForm(formData, {
      password: [required, minLength(8), password],
      confirmPassword: [required, confirmPassword(formData.password)],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (!token) return;

    setLoading(true);
    try {
      await authService.resetPassword(token, formData.password);
      navigate(routes.auth.login);
    } catch (err) {
      setError(err.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <SlideUp duration={500} delay={60}>
      <div className="auth-page reset-password-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Invalid Reset Link</h1>
            </div>
            <ScaleIn duration={400} delay={50}>
              <div className="alert alert-error">{error || 'Invalid or missing reset token'}</div>
            </ScaleIn>
            <a href={routes.auth.forgotPassword} className="btn btn-primary">
              Request New Link
            </a>
          </div>
        </div>
      </div>
      </SlideUp>
    );
  }

  return (
    <SlideUp duration={500} delay={60}>
    <div className="auth-page reset-password-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Reset Password</h1>
            <p>Enter your new password</p>
          </div>

          {error && (
            <ScaleIn duration={400} delay={50}>
              <div className="alert alert-error">{error}</div>
            </ScaleIn>
          )}

          <ScaleIn duration={400} delay={50}>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="password">New Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? 'error' : ''}
                placeholder="••••••••"
                disabled={loading}
              />
              {errors.password && <span className="error-message">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? 'error' : ''}
                placeholder="••••••••"
                disabled={loading}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
          </ScaleIn>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

export default ResetPasswordPage;

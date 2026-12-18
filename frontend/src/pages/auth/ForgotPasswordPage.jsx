// Forgot Password Page
// Mirrors backend auth forgot-password route

import { useState } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { routes } from '../../routes';
import { validateForm } from '../../utils/validation';
import { required, email } from '../../utils/validation';

export function ForgotPasswordPage() {
  const { login } = useAuthContext();
  const [formData, setFormData] = useState({ email: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const validation = validateForm(formData, {
      email: [required, email],
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      // Call auth service forgot password
      const { authService } = await import('../../services/auth/auth.service');
      await authService.forgotPassword(formData.email);
      setMessage('If the email exists, a password reset link has been sent.');
    } catch (err) {
      setMessage('If the email exists, a password reset link has been sent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page forgot-password-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Forgot Password</h1>
            <p>Enter your email to receive a reset link</p>
          </div>

          {message && <div className="alert alert-info">{message}</div>}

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
                disabled={loading}
              />
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              <a href={routes.auth.login}>Back to Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
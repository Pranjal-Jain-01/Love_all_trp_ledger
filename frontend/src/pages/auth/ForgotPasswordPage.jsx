// Forgot Password Page
// Mirrors backend auth forgot-password route

import { useState } from 'react';
import { routes } from '../../routes';
import { email, required, validateForm } from '../../utils/validation';
import { authService } from '../../services/auth/auth.service';
import { SlideUp, ScaleIn } from '../../components/animations';

export function ForgotPasswordPage() {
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
      await authService.forgotPassword(formData.email.trim());
      setMessage('If the email exists, a password reset link has been sent.');
    } catch {
      setMessage('If the email exists, a password reset link has been sent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SlideUp duration={500} delay={60}>
    <div className="auth-page forgot-password-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Forgot Password</h1>
            <p>Enter your email to receive a reset link</p>
          </div>

          {message && (
            <ScaleIn duration={400} delay={50}>
              <div className="alert alert-info">{message}</div>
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
          </ScaleIn>

          <div className="auth-footer">
            <p>
              <a href={routes.auth.login}>Back to Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </div>
    </SlideUp>
  );
}

export default ForgotPasswordPage;

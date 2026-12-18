// Verify Email Page
// Mirrors backend auth verify-email route

import { useState, useEffect } from 'react';
import { useAuthContext } from '../../context/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { routes } from '../../routes';

export function VerifyEmailPage() {
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token');

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Invalid or missing verification token');
        return;
      }

      try {
        const { authService } = await import('../../services/auth/auth.service');
        await authService.verifyEmail(token);
        setStatus('success');
        setMessage('Email verified successfully!');
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'Verification failed');
      }
    };

    verify();
  }, [token]);

  const handleResend = async () => {
    try {
      const { authService } = await import('../../services/auth/auth.service');
      await authService.resendVerification();
      setMessage('Verification email sent!');
    } catch (err) {
      setMessage(err.message || 'Failed to resend');
    }
  };

  if (status === 'verifying') {
    return (
      <div className="auth-page verify-email-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Verifying Email</h1>
              <div className="spinner"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page verify-email-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>{status === 'success' ? 'Email Verified' : 'Verification Failed'}</h1>
          </div>

          <div className={`alert alert-${status === 'success' ? 'success' : 'error'}`}>
            {message}
          </div>

          <div className="auth-actions">
            {status === 'success' ? (
              <a href={routes.auth.login} className="btn btn-primary">
                Sign In
              </a>
            ) : (
              <>
                <button onClick={handleResend} className="btn btn-secondary">
                  Resend Verification Email
                </button>
                <a href={routes.auth.register} className="btn btn-primary">
                  Register Again
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmailPage;
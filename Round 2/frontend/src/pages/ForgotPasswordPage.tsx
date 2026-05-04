import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../api/auth';
import axios from 'axios';

export default function ForgotPasswordPage() {
  const [email, setEmail]           = useState('');
  const [emailError, setEmailError] = useState('');
  const [serverError, setServerError] = useState('');
  const [success, setSuccess]       = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(): boolean {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Please enter a valid email address.');
      return false;
    }
    setEmailError('');
    return true;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await forgotPassword({ email });
      setSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(err.response?.data?.message ?? 'Something went wrong. Please try again.');
      } else {
        setServerError('An unexpected error occurred.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-icon" aria-hidden="true">📧</span>
          <h1 className="auth-title">Forgot password?</h1>
          <p className="auth-subtitle">
            Enter the email address associated with your account and we'll send you a reset link.
          </p>
        </div>

        {/* ── Success state ── */}
        {success ? (
          <div className="alert alert-success" role="status">
            ✅ Check your inbox — a password reset link has been sent to <strong>{email}</strong>.
            <br />
            <small>Didn't get it? Check your spam folder.</small>
          </div>
        ) : (
          <>
            {serverError && (
              <div className="alert alert-error" role="alert">{serverError}</div>
            )}

            <form method="post" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="forgot-email" className="form-label">Email address</label>
                <input
                  id="forgot-email"
                  type="email"
                  className={`form-input${emailError ? ' input-error' : ''}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  aria-describedby={emailError ? 'forgot-email-err' : undefined}
                />
                {emailError && (
                  <span id="forgot-email-err" className="field-error" role="alert">
                    {emailError}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending link…' : 'Send reset link'}
              </button>
            </form>
          </>
        )}

        <p className="auth-footer-text">
          <Link to="/login" className="auth-link">← Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}

import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../api/auth';
import { validatePassword, type FieldErrors } from '../types/auth';
import axios from 'axios';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Token is passed as ?token=<value> in the email reset link
  const token = searchParams.get('token') ?? '';

  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors]       = useState<FieldErrors>({});
  const [serverError, setServerError]       = useState('');
  const [success, setSuccess]               = useState(false);
  const [isSubmitting, setIsSubmitting]     = useState(false);

  function validate(): boolean {
    const errors: FieldErrors = {};
    const pwdError = validatePassword(password);
    if (pwdError) errors.password = pwdError;
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError('');
    if (!token) {
      setServerError('Reset token is missing. Please use the link from your email.');
      return;
    }
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await resetPassword({ token, password });
      setSuccess(true);
      setTimeout(() => navigate('/login', { replace: true }), 3000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(
          err.response?.data?.message ?? 'Password reset failed. The link may have expired.',
        );
      } else {
        setServerError('An unexpected error occurred.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Missing / invalid token — show a clear message immediately
  if (!token) {
    return (
      <main className="auth-page">
        <div className="auth-card">
          <div className="auth-brand">
            <span className="auth-brand-icon" aria-hidden="true">⚠️</span>
            <h1 className="auth-title">Invalid link</h1>
          </div>
          <div className="alert alert-error" role="alert">
            This reset link is invalid or has expired. Please request a new one.
          </div>
          <p className="auth-footer-text">
            <Link to="/forgot-password" className="auth-link">Request a new link</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-brand-icon" aria-hidden="true">🔑</span>
          <h1 className="auth-title">Set new password</h1>
          <p className="auth-subtitle">Choose a strong password for your account.</p>
        </div>

        {/* ── Success state ── */}
        {success ? (
          <div className="alert alert-success" role="status">
            ✅ Password updated successfully! Redirecting you to sign in…
          </div>
        ) : (
          <>
            {serverError && (
              <div className="alert alert-error" role="alert">{serverError}</div>
            )}

            {/* Password rules callout */}
            <div className="password-rules">
              <strong>Password requirements:</strong>
              <ul>
                <li className={password.length >= 8 ? 'rule-met' : ''}>At least 8 characters</li>
                <li className={/[A-Z]/.test(password) ? 'rule-met' : ''}>At least 1 uppercase letter</li>
                <li className={/[0-9]/.test(password) ? 'rule-met' : ''}>At least 1 number</li>
              </ul>
            </div>

            <form method="post" onSubmit={handleSubmit} noValidate>
              {/* New password */}
              <div className="form-group">
                <label htmlFor="reset-password" className="form-label">New password</label>
                <input
                  id="reset-password"
                  type="password"
                  className={`form-input${fieldErrors.password ? ' input-error' : ''}`}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  aria-describedby={fieldErrors.password ? 'reset-pwd-err' : undefined}
                />
                {fieldErrors.password && (
                  <span id="reset-pwd-err" className="field-error" role="alert">
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              {/* Confirm password */}
              <div className="form-group">
                <label htmlFor="reset-confirm" className="form-label">Confirm new password</label>
                <input
                  id="reset-confirm"
                  type="password"
                  className={`form-input${fieldErrors.confirmPassword ? ' input-error' : ''}`}
                  placeholder="Repeat your new password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  aria-describedby={fieldErrors.confirmPassword ? 'reset-confirm-err' : undefined}
                />
                {fieldErrors.confirmPassword && (
                  <span id="reset-confirm-err" className="field-error" role="alert">
                    {fieldErrors.confirmPassword}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving…' : 'Set new password'}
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

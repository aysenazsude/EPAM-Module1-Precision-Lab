import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { validatePassword, type FieldErrors } from '../types/auth';
import axios from 'axios';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [email, setEmail]                   = useState('');
  const [password, setPassword]             = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors]       = useState<FieldErrors>({});
  const [serverError, setServerError]       = useState('');
  const [isSubmitting, setIsSubmitting]     = useState(false);

  // ─── Client-side validation ─────────────────────────────────────────────────
  function validate(): boolean {
    const errors: FieldErrors = {};

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    const pwdError = validatePassword(password);
    if (pwdError) errors.password = pwdError;

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  // ─── Submit ──────────────────────────────────────────────────────────────────
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const data = await registerUser({ email, password });
      login(data.token, data.user);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setServerError(err.response?.data?.message ?? 'Registration failed. Please try again.');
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
        {/* ── Brand ── */}
        <div className="auth-brand">
          <span className="auth-brand-icon" aria-hidden="true">🔐</span>
          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Sign up with your email to get started</p>
        </div>

        {/* ── Server error ── */}
        {serverError && (
          <div className="alert alert-error" role="alert">
            {serverError}
          </div>
        )}

        {/* ── Password rules callout ── */}
        <div className="password-rules">
          <strong>Password requirements:</strong>
          <ul>
            <li className={password.length >= 8 ? 'rule-met' : ''}>At least 8 characters</li>
            <li className={/[A-Z]/.test(password) ? 'rule-met' : ''}>At least 1 uppercase letter</li>
            <li className={/[0-9]/.test(password) ? 'rule-met' : ''}>At least 1 number</li>
          </ul>
        </div>

        {/* ── Form ── */}
        <form method="post" onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">Email address</label>
            <input
              id="reg-email"
              type="email"
              className={`form-input${fieldErrors.email ? ' input-error' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-describedby={fieldErrors.email ? 'reg-email-err' : undefined}
            />
            {fieldErrors.email && (
              <span id="reg-email-err" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="reg-password" className="form-label">Password</label>
            <input
              id="reg-password"
              type="password"
              className={`form-input${fieldErrors.password ? ' input-error' : ''}`}
              placeholder="Create a strong password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-describedby={fieldErrors.password ? 'reg-pwd-err' : undefined}
            />
            {fieldErrors.password && (
              <span id="reg-pwd-err" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          {/* Confirm password */}
          <div className="form-group">
            <label htmlFor="reg-confirm" className="form-label">Confirm password</label>
            <input
              id="reg-confirm"
              type="password"
              className={`form-input${fieldErrors.confirmPassword ? ' input-error' : ''}`}
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              aria-describedby={fieldErrors.confirmPassword ? 'reg-confirm-err' : undefined}
            />
            {fieldErrors.confirmPassword && (
              <span id="reg-confirm-err" className="field-error" role="alert">
                {fieldErrors.confirmPassword}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import type { FieldErrors } from '../types/auth';
import axios from 'axios';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [fieldErrors, setFieldErrors]   = useState<FieldErrors>({});
  const [serverError, setServerError]   = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ─── Client-side validation ─────────────────────────────────────────────────
  function validate(): boolean {
    const errors: FieldErrors = {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) errors.password = 'Password is required.';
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
      const data = await loginUser({ email, password });
      login(data.token, data.user);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        setServerError(
          status === 401
            ? 'Invalid email or password.'
            : err.response?.data?.message ?? 'Login failed. Please try again.',
        );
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
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in with your email and password</p>
        </div>

        {/* ── Server error ── */}
        {serverError && (
          <div className="alert alert-error" role="alert">
            {serverError}
          </div>
        )}

        {/* ── Form ── */}
        <form method="post" onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">Email address</label>
            <input
              id="login-email"
              type="email"
              className={`form-input${fieldErrors.email ? ' input-error' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-describedby={fieldErrors.email ? 'login-email-err' : undefined}
            />
            {fieldErrors.email && (
              <span id="login-email-err" className="field-error" role="alert">
                {fieldErrors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="login-password" className="form-label">Password</label>
              <Link to="/forgot-password" className="auth-link forgot-link">
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              className={`form-input${fieldErrors.password ? ' input-error' : ''}`}
              placeholder="Your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-describedby={fieldErrors.password ? 'login-pwd-err' : undefined}
            />
            {fieldErrors.password && (
              <span id="login-pwd-err" className="field-error" role="alert">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer-text">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create one</Link>
        </p>
      </div>
    </main>
  );
}

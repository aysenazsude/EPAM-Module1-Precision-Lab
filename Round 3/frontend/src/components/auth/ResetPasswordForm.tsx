import React, { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import styles from './Auth.module.css';

type Step = 'request' | 'sent' | 'reset' | 'done';

interface Props {
  onNavigate: (page: 'login' | 'register' | 'reset') => void;
}

export default function ResetPasswordForm({ onNavigate }: Props) {
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-read token from URL (?token=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      setToken(urlToken);
      setStep('reset');
    }
  }, []);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await authService.requestPasswordReset({ email });
    setLoading(false);
    setStep('sent');
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const result = await authService.confirmPasswordReset({ token, newPassword });
    setLoading(false);

    if (result.success) {
      setStep('done');
    } else {
      setError(result.error?.message || 'Connection failed. Please try again.');
    }
  };

  if (step === 'sent') {
    return (
      <div className={styles.card}>
        <div className={styles.icon}>📧</div>
        <h1 className={styles.title}>Check Your Email</h1>
        <p className={styles.subtitle}>
          If <strong>{email}</strong> is registered, you'll receive a reset link shortly.
        </p>
        <button className={styles.btn} onClick={() => onNavigate('login')}>
          Back to Sign In
        </button>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className={styles.card}>
        <div className={styles.icon}>✅</div>
        <h1 className={styles.title}>Password Reset!</h1>
        <p className={styles.subtitle}>Your password has been changed. You can now sign in.</p>
        <button className={styles.btn} onClick={() => onNavigate('login')}>
          Sign In
        </button>
      </div>
    );
  }

  if (step === 'reset') {
    return (
      <div className={styles.card}>
        <h1 className={styles.title}>New Password</h1>
        <p className={styles.subtitle}>Enter your new password below.</p>

        <form onSubmit={handleConfirmReset} className={styles.form} noValidate>
          <div className={styles.field}>
            <label htmlFor="newPassword" className={styles.label}>New Password</label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={styles.input}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              required
              autoComplete="new-password"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`${styles.input} ${
                confirmPassword && newPassword !== confirmPassword ? styles.inputError : ''
              }`}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>

          {error && <div className={styles.error} role="alert">{error}</div>}

          <button type="submit" className={styles.btn} disabled={loading}>
            {loading ? <span className={styles.spinner} /> : 'Reset Password'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Forgot Password?</h1>
      <p className={styles.subtitle}>
        Enter your email and we'll send you a reset link.
      </p>

      <form onSubmit={handleRequestReset} className={styles.form} noValidate>
        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>Email address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={styles.input}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        {error && <div className={styles.error} role="alert">{error}</div>}

        <button type="submit" className={styles.btn} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : 'Send Reset Link'}
        </button>
      </form>

      <p className={styles.footer}>
        <button className={styles.link} onClick={() => onNavigate('login')}>
          ← Back to Sign In
        </button>
      </p>
    </div>
  );
}

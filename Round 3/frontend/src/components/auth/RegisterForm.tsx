import React, { useState } from 'react';
import { authService, tokenStorage } from '../../services/authService';
import styles from './Auth.module.css';

interface Props {
  onSuccess: () => void;
  onNavigate: (page: 'login' | 'register' | 'reset') => void;
}

function getPasswordStrength(password: string): { label: string; level: number } {
  let level = 0;
  if (password.length >= 8) level++;
  if (/[A-Z]/.test(password)) level++;
  if (/[0-9]/.test(password)) level++;
  if (/[^A-Za-z0-9]/.test(password)) level++;

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { label: labels[level] || '', level };
}

export default function RegisterForm({ onSuccess, onNavigate }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    const result = await authService.register({ email, password });
    setLoading(false);

    if (result.success && result.data) {
      tokenStorage.save(result.data.token);
      onSuccess();
    } else {
      setError(result.error?.message || 'Connection failed. Please try again.');
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Create Account</h1>
      <p className={styles.subtitle}>Join us today. It's free!</p>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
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

        <div className={styles.field}>
          <label htmlFor="password" className={styles.label}>Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            required
            autoComplete="new-password"
          />
          {password && (
            <div className={styles.strengthBar}>
              <div
                className={`${styles.strengthFill} ${styles[`strength${strength.level}`]}`}
                style={{ width: `${(strength.level / 4) * 100}%` }}
              />
            </div>
          )}
          {password && (
            <span className={styles.strengthLabel}>{strength.label}</span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="confirmPassword" className={styles.label}>Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`${styles.input} ${
              confirmPassword && password !== confirmPassword ? styles.inputError : ''
            }`}
            placeholder="••••••••"
            required
            autoComplete="new-password"
          />
        </div>

        {error && <div className={styles.error} role="alert">{error}</div>}

        <button type="submit" className={styles.btn} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : 'Create Account'}
        </button>
      </form>

      <p className={styles.footer}>
        Already have an account?{' '}
        <button className={styles.link} onClick={() => onNavigate('login')}>
          Sign in
        </button>
      </p>
    </div>
  );
}

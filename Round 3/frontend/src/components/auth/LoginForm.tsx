import React, { useState } from 'react';
import { authService, tokenStorage } from '../../services/authService';
import styles from './Auth.module.css';

interface Props {
  onSuccess: () => void;
  onNavigate: (page: 'login' | 'register' | 'reset') => void;
}

export default function LoginForm({ onSuccess, onNavigate }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await authService.login({ email, password });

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
      <h1 className={styles.title}>Sign In</h1>
      <p className={styles.subtitle}>Welcome back! Please sign in to continue.</p>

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
          <div className={styles.labelRow}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <button
              type="button"
              className={styles.link}
              onClick={() => onNavigate('reset')}
            >
              Forgot password?
            </button>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.input}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
        </div>

        {error && <div className={styles.error} role="alert">{error}</div>}

        <button type="submit" className={styles.btn} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : 'Sign In'}
        </button>
      </form>

      <p className={styles.footer}>
        Don't have an account?{' '}
        <button className={styles.link} onClick={() => onNavigate('register')}>
          Create one
        </button>
      </p>
    </div>
  );
}

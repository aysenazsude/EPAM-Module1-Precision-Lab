import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/database';
import { generateToken, SESSION_EXPIRY_SECONDS } from '../utils/jwt';
import { sendPasswordResetEmail } from '../utils/email';
import { AuthTokenData, User, PasswordResetToken } from '../types/auth';

const BCRYPT_COST = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 60 * 60 * 1000; // 1 hour
const RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

// ─── Validation ────────────────────────────────────────────────────────────────

export function validateEmail(email: string): void {
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new ValidationError('INVALID_EMAIL', 'Please provide a valid email address');
  }
}

export function validatePassword(password: string): void {
  if (!password || !PASSWORD_REGEX.test(password)) {
    throw new ValidationError(
      'WEAK_PASSWORD',
      'Password must be at least 8 characters with 1 uppercase letter and 1 number'
    );
  }
}

// ─── Custom Errors ─────────────────────────────────────────────────────────────

export class ValidationError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class AuthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

// ─── Register ──────────────────────────────────────────────────────────────────

export async function registerUser(
  email: string,
  password: string
): Promise<AuthTokenData> {
  validateEmail(email);
  validatePassword(password);

  const normalizedEmail = email.toLowerCase().trim();

  // Check if email already exists
  const existing = await pool.query<User>(
    'SELECT id FROM users WHERE email = $1',
    [normalizedEmail]
  );

  if (existing.rows.length > 0) {
    throw new AuthError('EMAIL_EXISTS', 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const userId = uuidv4();

  await pool.query(
    `INSERT INTO users (id, email, password_hash, created_at, updated_at)
     VALUES ($1, $2, $3, NOW(), NOW())`,
    [userId, normalizedEmail, passwordHash]
  );

  const token = generateToken({ userId, email: normalizedEmail });

  return { token, expiresIn: SESSION_EXPIRY_SECONDS };
}

// ─── Login ─────────────────────────────────────────────────────────────────────

export async function loginUser(
  email: string,
  password: string
): Promise<AuthTokenData> {
  validateEmail(email);

  if (!password) {
    throw new ValidationError('MISSING_PASSWORD', 'Password is required');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const result = await pool.query<User>(
    `SELECT id, email, password_hash, is_locked, failed_attempts, locked_until
     FROM users WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  // Always use a generic message for non-existent users (prevents email enumeration)
  if (!user) {
    throw new AuthError('INVALID_CREDENTIALS', 'Invalid email or password');
  }

  // Check if account is locked
  if (user.is_locked && user.locked_until) {
    const lockExpiry = new Date(user.locked_until);
    if (lockExpiry > new Date()) {
      throw new AuthError('ACCOUNT_LOCKED', 'Too many attempts. Try again in 1 hour.');
    }
    // Lock expired — reset
    await pool.query(
      `UPDATE users SET is_locked = false, failed_attempts = 0, locked_until = NULL
       WHERE id = $1`,
      [user.id]
    );
  }

  const isValidPassword = await bcrypt.compare(password, user.password_hash);

  if (!isValidPassword) {
    const newAttempts = (user.failed_attempts || 0) + 1;

    if (newAttempts >= MAX_FAILED_ATTEMPTS) {
      const lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
      await pool.query(
        `UPDATE users SET failed_attempts = $1, is_locked = true, locked_until = $2
         WHERE id = $3`,
        [newAttempts, lockedUntil, user.id]
      );
      throw new AuthError('ACCOUNT_LOCKED', 'Too many attempts. Try again in 1 hour.');
    }

    await pool.query(
      'UPDATE users SET failed_attempts = $1 WHERE id = $2',
      [newAttempts, user.id]
    );

    throw new AuthError('INVALID_CREDENTIALS', 'Invalid email or password');
  }

  // Success — reset failed attempts
  await pool.query(
    `UPDATE users SET failed_attempts = 0, is_locked = false, locked_until = NULL,
     updated_at = NOW() WHERE id = $1`,
    [user.id]
  );

  const token = generateToken({ userId: user.id, email: user.email });

  return { token, expiresIn: SESSION_EXPIRY_SECONDS };
}

// ─── Password Reset Request ────────────────────────────────────────────────────

export async function requestPasswordReset(email: string): Promise<void> {
  validateEmail(email);

  const normalizedEmail = email.toLowerCase().trim();

  const result = await pool.query<User>(
    'SELECT id, email FROM users WHERE email = $1',
    [normalizedEmail]
  );

  // Always return success to prevent email enumeration
  if (result.rows.length === 0) return;

  const user = result.rows[0];

  // Invalidate existing tokens
  await pool.query(
    'UPDATE password_reset_tokens SET used = true WHERE user_id = $1 AND used = false',
    [user.id]
  );

  const resetToken = uuidv4();
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

  await pool.query(
    `INSERT INTO password_reset_tokens (id, user_id, token, expires_at, used, created_at)
     VALUES ($1, $2, $3, $4, false, NOW())`,
    [uuidv4(), user.id, resetToken, expiresAt]
  );

  await sendPasswordResetEmail(user.email, resetToken);
}

// ─── Password Reset Confirm ────────────────────────────────────────────────────

export async function confirmPasswordReset(
  token: string,
  newPassword: string
): Promise<void> {
  validatePassword(newPassword);

  const result = await pool.query<PasswordResetToken>(
    `SELECT id, user_id, expires_at, used
     FROM password_reset_tokens WHERE token = $1`,
    [token]
  );

  const resetRecord = result.rows[0];

  if (!resetRecord) {
    throw new AuthError('INVALID_TOKEN', 'Invalid or expired reset token');
  }

  if (resetRecord.used) {
    throw new AuthError('TOKEN_USED', 'This reset link has already been used');
  }

  if (new Date(resetRecord.expires_at) < new Date()) {
    throw new AuthError('TOKEN_EXPIRED', 'This reset link has expired. Please request a new one');
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);

  await pool.query(
    `UPDATE users SET password_hash = $1, updated_at = NOW(),
     failed_attempts = 0, is_locked = false, locked_until = NULL
     WHERE id = $2`,
    [passwordHash, resetRecord.user_id]
  );

  await pool.query(
    'UPDATE password_reset_tokens SET used = true WHERE id = $1',
    [resetRecord.id]
  );
}

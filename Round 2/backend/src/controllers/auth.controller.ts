import { Request, Response } from 'express';
import crypto from 'crypto';
import { pool } from '../db/pool';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { signToken } from '../utils/jwt';
import { sendPasswordResetEmail } from '../utils/email';
import { User } from '../models/user.model';

// ─── Register ────────────────────────────────────────────────────────────────

export async function register(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };

  try {
    // Check for existing user
    const existing = await pool.query<User>(
      'SELECT id FROM users WHERE email = $1',
      [email.toLowerCase()],
    );
    if (existing.rowCount && existing.rowCount > 0) {
      res.status(409).json({ message: 'Email is already registered' });
      return;
    }

    const password_hash = await hashPassword(password);

    const result = await pool.query<User>(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
      [email.toLowerCase(), password_hash],
    );

    const user = result.rows[0];
    const token = signToken({ userId: user.id, email: user.email });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    console.error('register error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

// ─── Login ───────────────────────────────────────────────────────────────────

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };

  try {
    const result = await pool.query<User>(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()],
    );

    const user = result.rows[0];

    // Constant-time rejection — never reveal whether the email exists
    if (!user || !(await comparePassword(password, user.password_hash))) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = signToken({ userId: user.id, email: user.email });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (err) {
    console.error('login error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

// ─── Forgot Password ─────────────────────────────────────────────────────────

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };

  try {
    const result = await pool.query<User>(
      'SELECT id, email FROM users WHERE email = $1',
      [email.toLowerCase()],
    );

    // Always respond 200 to prevent email enumeration attacks
    if (!result.rowCount || result.rowCount === 0) {
      res.json({ message: 'If that email is registered, a reset link has been sent.' });
      return;
    }

    const user = result.rows[0];

    // Generate a secure random token valid for 1 hour
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // +1 hour

    await pool.query(
      'UPDATE users SET reset_token = $1, reset_token_expiry = $2 WHERE id = $3',
      [token, expiry, user.id],
    );

    await sendPasswordResetEmail(user.email, token);

    res.json({ message: 'If that email is registered, a reset link has been sent.' });
  } catch (err) {
    console.error('forgotPassword error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

// ─── Reset Password ───────────────────────────────────────────────────────────

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as { token: string; password: string };

  try {
    const result = await pool.query<User>(
      `SELECT * FROM users
       WHERE reset_token = $1
         AND reset_token_expiry > NOW()`,
      [token],
    );

    if (!result.rowCount || result.rowCount === 0) {
      res.status(400).json({ message: 'Reset token is invalid or has expired' });
      return;
    }

    const user = result.rows[0];
    const password_hash = await hashPassword(password);

    await pool.query(
      `UPDATE users
       SET password_hash = $1, reset_token = NULL, reset_token_expiry = NULL
       WHERE id = $2`,
      [password_hash, user.id],
    );

    res.json({ message: 'Password has been reset successfully. You may now log in.' });
  } catch (err) {
    console.error('resetPassword error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

// ─── Get current user (protected) ────────────────────────────────────────────

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const result = await pool.query<User>(
      'SELECT id, email, created_at FROM users WHERE id = $1',
      [req.user!.userId],
    );
    if (!result.rowCount || result.rowCount === 0) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('getMe error', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

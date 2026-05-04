import { Request, Response } from 'express';
import {
  registerUser,
  loginUser,
  requestPasswordReset,
  confirmPasswordReset,
  ValidationError,
  AuthError,
} from '../services/authService';
import { ApiResponse, AuthTokenData } from '../types/auth';

// ─── POST /api/auth/register ───────────────────────────────────────────────────

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Email and password are required' },
      };
      res.status(400).json(response);
      return;
    }

    const tokenData = await registerUser(email, password);

    const response: ApiResponse<AuthTokenData> = {
      success: true,
      data: tokenData,
    };
    res.status(201).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

// ─── POST /api/auth/login ──────────────────────────────────────────────────────

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const response: ApiResponse = {
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Email and password are required' },
      };
      res.status(400).json(response);
      return;
    }

    const tokenData = await loginUser(email, password);

    const response: ApiResponse<AuthTokenData> = {
      success: true,
      data: tokenData,
    };
    res.status(200).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

// ─── POST /api/auth/reset-password ────────────────────────────────────────────

export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email, token, newPassword } = req.body;

    // Step 1: Request reset (email provided, no token)
    if (email && !token) {
      await requestPasswordReset(email);
      const response: ApiResponse = {
        success: true,
        data: undefined,
      };
      // Return success regardless of whether email exists
      res.status(200).json({ ...response, message: 'If that email exists, a reset link has been sent.' });
      return;
    }

    // Step 2: Confirm reset (token + newPassword provided)
    if (token && newPassword) {
      await confirmPasswordReset(token, newPassword);
      const response: ApiResponse = {
        success: true,
        data: undefined,
      };
      res.status(200).json({ ...response, message: 'Password reset successfully.' });
      return;
    }

    const response: ApiResponse = {
      success: false,
      error: { code: 'MISSING_FIELDS', message: 'Provide email to request reset, or token and newPassword to confirm' },
    };
    res.status(400).json(response);
  } catch (error) {
    handleAuthError(error, res);
  }
}

// ─── Error Handler ─────────────────────────────────────────────────────────────

function handleAuthError(error: unknown, res: Response): void {
  if (error instanceof ValidationError) {
    const response: ApiResponse = {
      success: false,
      error: { code: error.code, message: error.message },
    };
    res.status(400).json(response);
    return;
  }

  if (error instanceof AuthError) {
    const statusMap: Record<string, number> = {
      INVALID_CREDENTIALS: 401,
      ACCOUNT_LOCKED: 429,
      EMAIL_EXISTS: 409,
      INVALID_TOKEN: 400,
      TOKEN_USED: 400,
      TOKEN_EXPIRED: 400,
    };
    const response: ApiResponse = {
      success: false,
      error: { code: error.code, message: error.message },
    };
    res.status(statusMap[error.code] || 400).json(response);
    return;
  }

  console.error('Unexpected error:', error);
  const response: ApiResponse = {
    success: false,
    error: { code: 'SERVER_ERROR', message: 'Connection failed. Please try again.' },
  };
  res.status(500).json(response);
}

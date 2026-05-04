// ─── Request shapes ───────────────────────────────────────────────────────────

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
  confirmPassword: string;
}

// ─── Response shapes ──────────────────────────────────────────────────────────

export interface AuthUser {
  id: number;
  email: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface MessageResponse {
  message: string;
}

// ─── Validation ───────────────────────────────────────────────────────────────

export interface FieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

/**
 * Returns an error string if the password fails requirements, undefined if valid.
 * Rules: min 8 chars, at least 1 uppercase letter, at least 1 number.
 */
export function validatePassword(password: string): string | undefined {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  return undefined;
}

import {
  ApiResponse,
  AuthTokenData,
  RegisterPayload,
  LoginPayload,
  ResetRequestPayload,
  ResetConfirmPayload,
} from '../types/auth';

const BASE_URL = '/api/auth';

async function request<T>(
  endpoint: string,
  body: object
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data: ApiResponse<T> = await res.json();
    return data;
  } catch {
    return {
      success: false,
      error: { code: 'NETWORK_ERROR', message: 'Connection failed. Please try again.' },
    };
  }
}

export const authService = {
  register(payload: RegisterPayload): Promise<ApiResponse<AuthTokenData>> {
    return request<AuthTokenData>('/register', payload);
  },

  login(payload: LoginPayload): Promise<ApiResponse<AuthTokenData>> {
    return request<AuthTokenData>('/login', payload);
  },

  requestPasswordReset(payload: ResetRequestPayload): Promise<ApiResponse> {
    return request('/reset-password', payload);
  },

  confirmPasswordReset(payload: ResetConfirmPayload): Promise<ApiResponse> {
    return request('/reset-password', payload);
  },
};

// ─── Token Storage Helpers ─────────────────────────────────────────────────────

export const tokenStorage = {
  save(token: string): void {
    localStorage.setItem('auth_token', token);
  },
  get(): string | null {
    return localStorage.getItem('auth_token');
  },
  remove(): void {
    localStorage.removeItem('auth_token');
  },
};

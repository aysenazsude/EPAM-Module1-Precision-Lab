export interface ApiResponse<T = undefined> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  message?: string;
}

export interface AuthTokenData {
  token: string;
  expiresIn: number;
}

export interface RegisterPayload {
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetRequestPayload {
  email: string;
}

export interface ResetConfirmPayload {
  token: string;
  newPassword: string;
}

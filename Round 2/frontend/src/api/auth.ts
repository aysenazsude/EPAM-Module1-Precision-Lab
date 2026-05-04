import axios from 'axios';
import type {
  AuthResponse,
  MessageResponse,
  RegisterRequest,
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '../types/auth';

// ─── Axios instance ───────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT from localStorage on every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Auth endpoints ───────────────────────────────────────────────────────────

export async function registerUser(data: Omit<RegisterRequest, 'confirmPassword'>): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>('/auth/register', data);
  return res.data;
}

export async function loginUser(data: LoginRequest): Promise<AuthResponse> {
  const res = await api.post<AuthResponse>('/auth/login', data);
  return res.data;
}

export async function forgotPassword(data: ForgotPasswordRequest): Promise<MessageResponse> {
  const res = await api.post<MessageResponse>('/auth/forgot-password', data);
  return res.data;
}

export async function resetPassword(data: Omit<ResetPasswordRequest, 'confirmPassword'>): Promise<MessageResponse> {
  const res = await api.post<MessageResponse>('/auth/reset-password', data);
  return res.data;
}

export async function getMe(): Promise<{ id: number; email: string }> {
  const res = await api.get<{ id: number; email: string }>('/auth/me');
  return res.data;
}

export default api;

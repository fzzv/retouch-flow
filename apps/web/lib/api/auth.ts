/**
 * Layer 2: Auth API SDK
 * 按业务域封装 HTTP 调用 + token 副作用
 */

import { httpClient, setAccessToken } from '@/lib/http-client';

// ---------- Types ----------

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

// ---------- API 函数 ----------

export async function loginApi(data: LoginRequest): Promise<AuthResponse> {
  const result = await httpClient<AuthResponse>('/auth/login', {
    method: 'POST',
    body: data,
  });
  setAccessToken(result.accessToken);
  return result;
}

export async function registerApi(data: RegisterRequest): Promise<AuthResponse> {
  const result = await httpClient<AuthResponse>('/auth/register', {
    method: 'POST',
    body: data,
  });
  setAccessToken(result.accessToken);
  return result;
}

export async function refreshApi(): Promise<AuthResponse> {
  const result = await httpClient<AuthResponse>('/auth/refresh', {
    method: 'POST',
  });
  setAccessToken(result.accessToken);
  return result;
}

export async function logoutApi(): Promise<void> {
  await httpClient<void>('/auth/logout', {
    method: 'POST',
  });
  setAccessToken(null);
}

export async function getMeApi(): Promise<User> {
  return httpClient<User>('/auth/me');
}

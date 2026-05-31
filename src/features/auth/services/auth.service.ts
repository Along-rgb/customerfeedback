import { apiClient } from '@/lib/api/client';
import type { User } from '@/types/v1';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

export const authApiService = {
  login(payload: LoginPayload): Promise<LoginResponse> {
    return apiClient.post<LoginResponse>('/auth/login', payload, false);
  },

  changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    return apiClient.post('/users/change-password', payload);
  },

  resetPassword(userId: string, newPassword: string): Promise<{ message: string }> {
    return apiClient.post(`/users/${userId}/reset-password`, { newPassword });
  },
};

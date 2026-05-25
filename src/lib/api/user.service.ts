import { apiClient } from './client';
import type { PaginatedResponse, User, UserRole } from '@/types/v1';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  regionId?: string;
  provinceId?: string;
}

export const userApiService = {
  list(params?: ListUsersParams): Promise<PaginatedResponse<User>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.role) searchParams.set('role', params.role);
    if (typeof params?.isActive === 'boolean') searchParams.set('isActive', String(params.isActive));
    if (params?.search) searchParams.set('search', params.search);
    const qs = searchParams.toString();
    return apiClient.get<PaginatedResponse<User>>(`/users${qs ? `?${qs}` : ''}`);
  },

  create(payload: CreateUserPayload): Promise<User> {
    return apiClient.post<User>('/users', payload);
  },

  updateRole(userId: string, role: UserRole): Promise<User> {
    return apiClient.patch<User>(`/users/${userId}/role`, { role });
  },

  updateStatus(userId: string, isActive: boolean): Promise<User> {
    return apiClient.patch<User>(`/users/${userId}/status`, { isActive });
  },
};

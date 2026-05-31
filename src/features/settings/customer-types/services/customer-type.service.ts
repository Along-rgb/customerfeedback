import { apiClient } from '@/lib/api/client';
import type { CustomerType } from '@/types/v1';

export interface CreateCustomerTypePayload {
  name: string;
  code?: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateCustomerTypePayload {
  name?: string;
  code?: string;
  description?: string;
  isActive?: boolean;
}

export const customerTypeApiService = {
  list(): Promise<CustomerType[]> {
    return apiClient.get<CustomerType[]>('/customer-types', false);
  },

  getById(id: string): Promise<CustomerType> {
    return apiClient.get<CustomerType>(`/customer-types/${id}`);
  },

  create(payload: CreateCustomerTypePayload): Promise<CustomerType> {
    return apiClient.post<CustomerType>('/customer-types', payload);
  },

  update(id: string, payload: UpdateCustomerTypePayload): Promise<CustomerType> {
    return apiClient.patch<CustomerType>(`/customer-types/${id}`, payload);
  },

  delete(id: string): Promise<void> {
    return apiClient.del<void>(`/customer-types/${id}`);
  },
};

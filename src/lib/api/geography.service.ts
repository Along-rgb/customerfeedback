import { apiClient } from './client';
import type { Region, Province, District, Village } from '@/types/v1';

export const geographyApiService = {
  listRegions(authenticated = true): Promise<Region[]> {
    return apiClient.get<Region[]>('/regions', authenticated);
  },

  listProvinces(
    params?: string | { regionId?: string; limit?: number; page?: number },
    authenticated = true,
  ): Promise<Province[]> {
    const searchParams = new URLSearchParams();
    if (typeof params === 'string') {
      searchParams.set('regionId', params);
    } else {
      if (params?.regionId) searchParams.set('regionId', params.regionId);
      if (typeof params?.limit === 'number') searchParams.set('limit', String(params.limit));
      if (typeof params?.page === 'number') searchParams.set('page', String(params.page));
    }
    const qs = searchParams.toString();
    return apiClient.get<Province[]>(`/provinces${qs ? `?${qs}` : ''}`, authenticated);
  },

  listDistricts(provinceId?: string, authenticated = true): Promise<District[]> {
    const searchParams = new URLSearchParams();
    if (provinceId) searchParams.set('provinceId', provinceId);
    const qs = searchParams.toString();
    return apiClient.get<District[]>(`/districts${qs ? `?${qs}` : ''}`, authenticated);
  },

  listVillages(filters?: { regionId?: string; provinceId?: string; districtId?: string }, authenticated = true): Promise<Village[]> {
    const searchParams = new URLSearchParams();
    if (filters?.regionId) searchParams.set('regionId', filters.regionId);
    if (filters?.provinceId) searchParams.set('provinceId', filters.provinceId);
    if (filters?.districtId) searchParams.set('districtId', filters.districtId);
    const qs = searchParams.toString();
    return apiClient.get<Village[]>(`/villages${qs ? `?${qs}` : ''}`, authenticated);
  },

  createVillage(payload: { name: string; regionId: string; provinceId: string; districtId: string }): Promise<Village> {
    return apiClient.post<Village>('/villages', payload);
  },

  updateVillage(id: string, payload: Partial<{ name: string; regionId: string; provinceId: string; districtId: string }>): Promise<Village> {
    return apiClient.patch<Village>(`/villages/${id}`, payload);
  },
};

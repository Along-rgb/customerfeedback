import { apiClient } from './client';
import type { Region, Province, District, Village } from '@/types/v1';

export const geographyApiService = {
  listRegions(): Promise<Region[]> {
    return apiClient.get<Region[]>('/regions');
  },

  listProvinces(regionId?: string): Promise<Province[]> {
    const searchParams = new URLSearchParams();
    if (regionId) searchParams.set('regionId', regionId);
    const qs = searchParams.toString();
    return apiClient.get<Province[]>(`/provinces${qs ? `?${qs}` : ''}`);
  },

  listDistricts(provinceId?: string): Promise<District[]> {
    const searchParams = new URLSearchParams();
    if (provinceId) searchParams.set('provinceId', provinceId);
    const qs = searchParams.toString();
    return apiClient.get<District[]>(`/districts${qs ? `?${qs}` : ''}`);
  },

  listVillages(filters?: { regionId?: string; provinceId?: string; districtId?: string }): Promise<Village[]> {
    const searchParams = new URLSearchParams();
    if (filters?.regionId) searchParams.set('regionId', filters.regionId);
    if (filters?.provinceId) searchParams.set('provinceId', filters.provinceId);
    if (filters?.districtId) searchParams.set('districtId', filters.districtId);
    const qs = searchParams.toString();
    return apiClient.get<Village[]>(`/villages${qs ? `?${qs}` : ''}`);
  },

  createVillage(payload: { name: string; regionId: string; provinceId: string; districtId: string }): Promise<Village> {
    return apiClient.post<Village>('/villages', payload);
  },

  updateVillage(id: string, payload: Partial<{ name: string; regionId: string; provinceId: string; districtId: string }>): Promise<Village> {
    return apiClient.patch<Village>(`/villages/${id}`, payload);
  },
};

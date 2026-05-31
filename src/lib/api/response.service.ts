import { apiClient } from './client';
import { getAuthUser } from '@/lib/auth';
import type { PaginatedResponse, SurveyAnswer, SurveyResponse } from '@/types/v1';

export interface SubmitResponsePayload {
  surveyId: string;
  customerName: string;
  customerNumber: number;
  customerPhoneNumber: string;
  customerType: string;
  monoPhaseMeterCount: number;
  threePhaseMeterCount: number;
  transformer100kVA: number;
  provinceId: string;
  districtId: string;
  villageId: string;
  answers: SurveyAnswer[];
}

export interface ListResponsesParams {
  page?: number;
  limit?: number;
  surveyId?: string;
  provinceId?: string;
  customerType?: string;
  regionId?: string;
}

export const responseApiService = {
  submit(payload: SubmitResponsePayload): Promise<SurveyResponse> {
    return apiClient.post<SurveyResponse>('/survey-responses', payload, false);
  },

  list(params?: ListResponsesParams): Promise<PaginatedResponse<SurveyResponse>> {
    const user = getAuthUser();
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.surveyId) searchParams.set('surveyId', params.surveyId);
    if (params?.customerType) searchParams.set('customerType', params.customerType);

    if (user?.role === 'REGION_ADMIN' && user.regionId) {
      searchParams.set('regionId', user.regionId);
    } else if (user?.role === 'PROVINCE_ADMIN' && user.provinceId) {
      searchParams.set('provinceId', user.provinceId);
    } else if (user?.role === 'SUPER_ADMIN') {
      if (params?.provinceId) searchParams.set('provinceId', params.provinceId);
    }

    const qs = searchParams.toString();
    return apiClient.get<PaginatedResponse<SurveyResponse>>(`/survey-responses${qs ? `?${qs}` : ''}`);
  },
};

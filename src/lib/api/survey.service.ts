import { apiClient } from './client';
import type { PaginatedResponse, Survey } from '@/types/v1';

export interface CreateSurveyPayload {
  title: string;
  description?: string;
  isActive: boolean;
  sections: {
    title: string;
    description?: string;
    order: number;
    questions: {
      text: string;
      type: 'TEXT' | 'RATING' | 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
      isRequired?: boolean;
      order: number;
      options?: { text: string; value: string; order: number }[];
    }[];
  }[];
}

export interface ListSurveysParams {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

export const surveyApiService = {
  getActive(): Promise<Survey[]> {
    return apiClient.get<Survey[]>('/surveys/active', false);
  },

  getById(id: string): Promise<Survey> {
    return apiClient.get<Survey>(`/surveys/${id}`);
  },

  getActiveById(id: string): Promise<Survey | null> {
    return apiClient.get<Survey | null>(`/surveys/active?surveyId=${encodeURIComponent(id)}`, false);
  },

  list(params?: ListSurveysParams): Promise<PaginatedResponse<Survey>> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', String(params.page));
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (typeof params?.isActive === 'boolean') searchParams.set('isActive', String(params.isActive));
    const qs = searchParams.toString();
    return apiClient.get<PaginatedResponse<Survey>>(`/surveys${qs ? `?${qs}` : ''}`);
  },

  create(payload: CreateSurveyPayload): Promise<Survey> {
    return apiClient.post<Survey>('/surveys', payload);
  },
};

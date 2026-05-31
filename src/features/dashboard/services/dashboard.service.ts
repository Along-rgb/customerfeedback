import { apiClient } from '@/lib/api/client';
import type {
  FilterOptionsResponse,
  KpiResponse,
  GeographicHeatmapResponse,
  SatisfactionTrendResponse,
  SectionScoresResponse,
} from '@/features/dashboard/types';

export const dashboardApiService = {
  getFilterOptions(provinceId?: string, districtId?: string): Promise<FilterOptionsResponse> {
    const params = new URLSearchParams();
    if (provinceId) params.set('provinceId', provinceId);
    if (districtId) params.set('districtId', districtId);
    const qs = params.toString();
    return apiClient.get<FilterOptionsResponse>(`/dashboard/filter-options${qs ? `?${qs}` : ''}`);
  },

  getKpi(surveyId?: string, compareWithPreviousPeriod = true): Promise<KpiResponse> {
    const params = new URLSearchParams();
    if (surveyId) params.set('surveyId', surveyId);
    params.set('compareWithPreviousPeriod', String(compareWithPreviousPeriod));
    return apiClient.get<KpiResponse>(`/dashboard/kpi?${params.toString()}`);
  },

  getGeographicHeatmap(
    surveyId?: string,
    level: 'region' | 'province' | 'district' = 'province',
    startDate?: string | null,
    endDate?: string | null,
  ): Promise<GeographicHeatmapResponse> {
    const params = new URLSearchParams();
    if (surveyId) params.set('surveyId', surveyId);
    params.set('level', level);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    return apiClient.get<GeographicHeatmapResponse>(`/dashboard/geographic-heatmap?${params.toString()}`);
  },

  getTrend(
    surveyId?: string,
    groupBy: 'day' | 'week' | 'month' = 'month',
    startDate?: string | null,
    endDate?: string | null,
    questionId?: string,
  ): Promise<SatisfactionTrendResponse> {
    const params = new URLSearchParams();
    if (surveyId) params.set('surveyId', surveyId);
    params.set('groupBy', groupBy);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    if (questionId) params.set('questionId', questionId);
    return apiClient.get<SatisfactionTrendResponse>(`/dashboard/trend?${params.toString()}`);
  },

  getSectionScores(
    surveyId: string,
    startDate?: string | null,
    endDate?: string | null,
    compareProvinceId?: string | null,
  ): Promise<SectionScoresResponse> {
    const params = new URLSearchParams();
    params.set('surveyId', surveyId);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    if (compareProvinceId) params.set('compareProvinceId', compareProvinceId);
    return apiClient.get<SectionScoresResponse>(`/dashboard/section-scores?${params.toString()}`);
  },
};

import { apiClient } from '@/lib/api/client';
import type {
  OverallSummaryResponse,
  GeographicBreakdownResponse,
  CustomerTypeAnalysisResponse,
  QuestionDetailResponse,
  SectionGraphResponse,
  ReportFilters,
} from '@/features/reports/types';

function isValidUuid(id: string | null | undefined): id is string {
  if (!id) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function buildBaseDateParams(filters: ReportFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.surveyId) params.set('surveyId', filters.surveyId);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  return params;
}

export const reportsApiService = {
  getOverallSummary(filters: ReportFilters): Promise<OverallSummaryResponse> {
    const params = buildBaseDateParams(filters);
    return apiClient.get<OverallSummaryResponse>(`/reports/overall-summary?${params.toString()}`);
  },

  getGeographicBreakdown(
    level: 'region' | 'province' | 'district' | 'village',
    filters: ReportFilters,
  ): Promise<GeographicBreakdownResponse> {
    const params = buildBaseDateParams(filters);
    params.set('level', level);
    if (isValidUuid(filters.regionId)) params.set('regionId', filters.regionId);
    if (isValidUuid(filters.provinceId)) params.set('provinceId', filters.provinceId);
    return apiClient.get<GeographicBreakdownResponse>(`/reports/geographic?${params.toString()}`);
  },

  getCustomerTypeAnalysis(filters: ReportFilters): Promise<CustomerTypeAnalysisResponse> {
    const params = buildBaseDateParams(filters);
    return apiClient.get<CustomerTypeAnalysisResponse>(`/reports/customer-type-analysis?${params.toString()}`);
  },

  getQuestionDetail(
    surveyId: string,
    filters: ReportFilters,
    sectionId?: string,
    questionId?: string,
  ): Promise<QuestionDetailResponse> {
    const params = buildBaseDateParams(filters);
    params.set('surveyId', surveyId);
    if (sectionId) params.set('sectionId', sectionId);
    if (questionId) params.set('questionId', questionId);
    return apiClient.get<QuestionDetailResponse>(`/reports/question-detail?${params.toString()}`);
  },

  getSectionGraph(
    surveyId: string,
    sectionId: string,
    filters: ReportFilters,
  ): Promise<SectionGraphResponse> {
    const params = new URLSearchParams();
    params.set('surveyId', surveyId);
    params.set('sectionId', sectionId);
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.endDate) params.set('endDate', filters.endDate);
    if (isValidUuid(filters.regionId)) params.set('regionId', filters.regionId);
    if (isValidUuid(filters.provinceId)) params.set('provinceId', filters.provinceId);
    if (isValidUuid(filters.districtId)) params.set('districtId', filters.districtId);
    if (isValidUuid(filters.villageId)) params.set('villageId', filters.villageId);
    return apiClient.get<SectionGraphResponse>(`/reports/section-graph?${params.toString()}`);
  },

  async exportExcel(filters: Partial<Pick<ReportFilters, 'surveyId' | 'startDate' | 'endDate' | 'provinceId' | 'districtId'>> = {}): Promise<void> {
    const params = new URLSearchParams();
    if (isValidUuid(filters.surveyId)) params.set('surveyId', filters.surveyId);
    if (filters.startDate) params.set('startDate', filters.startDate);
    if (filters.endDate) params.set('endDate', filters.endDate);
    if (isValidUuid(filters.provinceId)) params.set('provinceId', filters.provinceId);
    if (isValidUuid(filters.districtId)) params.set('districtId', filters.districtId);

    const res = await apiClient.download(`/reports/export-excel?${params.toString()}`);
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EDL_Satisfaction_Export_${new Date().toISOString().slice(0, 10)}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },
};

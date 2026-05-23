import { v1db, generateId, currentTimestamp } from '@/services/v1/db';
import type { PaginatedResponse, SurveyResponse } from '@/types/v1';

export interface ListSurveyResponsesArgs {
  page?: number;
  limit?: number;
  surveyId?: string;
  provinceId?: string;
  customerType?: string;
}

export function addSurveyResponse(response: Omit<SurveyResponse, 'id' | 'createdAt'>): SurveyResponse {
  const id = generateId();
  const now = currentTimestamp();
  const item: SurveyResponse = {
    ...response,
    id,
    createdAt: now,
  };

  v1db.surveyResponses.set(id, item);
  return item;
}

export function listSurveyResponses({ page = 1, limit = 10, surveyId, provinceId, customerType }: ListSurveyResponsesArgs): PaginatedResponse<SurveyResponse> {
  let responses = Array.from(v1db.surveyResponses.values());

  if (surveyId) {
    responses = responses.filter((item) => item.surveyId === surveyId);
  }

  if (provinceId) {
    responses = responses.filter((item) => item.provinceId === provinceId);
  }

  if (customerType) {
    responses = responses.filter((item) => item.customerType === customerType);
  }

  const total = responses.length;
  const start = (page - 1) * limit;
  const data = responses.slice(start, start + limit);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

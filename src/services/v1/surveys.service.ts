import { v1db, generateId, currentTimestamp } from '@/services/v1/db';
import type { PaginatedResponse, QuestionOption, Survey, SurveyQuestion, SurveySection } from '@/types/v1';

export interface ListSurveysArgs {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

type NewSurveyQuestion = Omit<SurveyQuestion, 'id' | 'options'> & {
  id?: string;
  options?: Array<Omit<QuestionOption, 'id'> & { id?: string }>;
};

type NewSurveySection = Omit<SurveySection, 'id' | 'questions'> & {
  id?: string;
  questions: NewSurveyQuestion[];
};

export type NewSurvey = Omit<Survey, 'id' | 'createdAt' | 'updatedAt' | 'sections'> & {
  sections: NewSurveySection[];
};

export function listSurveys({ page = 1, limit = 10, isActive }: ListSurveysArgs): PaginatedResponse<Survey> {
  let surveys = Array.from(v1db.surveys.values());

  if (typeof isActive === 'boolean') {
    surveys = surveys.filter((survey) => survey.isActive === isActive);
  }

  const total = surveys.length;
  const start = (page - 1) * limit;
  const items = surveys.slice(start, start + limit);

  return {
    data: items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function getActiveSurveys(): Survey[] {
  return Array.from(v1db.surveys.values()).filter((survey) => survey.isActive);
}

export function getSurveyById(id: string): Survey | null {
  return v1db.surveys.get(id) ?? null;
}

function normalizeSurveySection(section: NewSurveySection): SurveySection {
  return {
    ...section,
    id: section.id ?? generateId(),
    questions: section.questions.map((question) => ({
      ...question,
      id: question.id ?? generateId(),
      options: question.options?.map((option) => ({
        ...option,
        id: option.id ?? generateId(),
      })),
    })),
  };
}

export function createSurvey(survey: NewSurvey): Survey {
  const id = generateId();
  const now = currentTimestamp();
  const item: Survey = {
    ...survey,
    id,
    createdAt: now,
    updatedAt: now,
    sections: survey.sections.map(normalizeSurveySection),
  };

  v1db.surveys.set(id, item);
  return item;
}

export type QuestionType = 'RATING' | 'TEXT' | 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';

export interface QuestionOption {
  id: string;
  text: string;
  value: string;
  order: number;
}

export interface SurveyQuestion {
  id: string;
  text: string;
  type: QuestionType;
  isRequired: boolean;
  order: number;
  options?: QuestionOption[];
}

export interface SurveySection {
  id: string;
  title: string;
  description?: string;
  order: number;
  questions: SurveyQuestion[];
}

export interface Survey {
  id: string;
  title: string;
  description?: string;
  isActive: boolean;
  sections: SurveySection[];
  createdAt: string;
  updatedAt: string;
}

export interface SurveyAnswerOption {
  optionId: string;
}

export interface SurveyAnswer {
  questionId: string;
  textValue?: string;
  ratingValue?: number;
  selectedOptions?: SurveyAnswerOption[];
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  customerName: string;
  customerNumber: number;
  customerPhoneNumber: string;
  customerType: string;
  monoPhaseMeterCount: number;
  threePhaseMeterCount: number;
  transformer100kVA: number;
  regionId?: string | null;
  provinceId: string;
  districtId: string;
  villageId: string;
  createdAt: string;
  answers: SurveyAnswer[];
}

export interface CustomerType {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Region {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Province {
  id: string;
  name: string;
  regionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface District {
  id: string;
  name: string;
  provinceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Village {
  id: string;
  name: string;
  regionId: string;
  provinceId: string;
  districtId: string;
  createdAt: string;
  updatedAt: string;
}

export type UserRole = 'SUPER_ADMIN' | 'REGION_ADMIN' | 'PROVINCE_ADMIN';

export interface User {
  id: string;
  username: string;
  email: string;
  name: string;
  password: string;
  role: UserRole;
  regionId?: string | null;
  provinceId?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

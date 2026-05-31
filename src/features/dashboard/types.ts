export interface UserScope {
  role: 'SUPER_ADMIN' | 'REGION_ADMIN' | 'PROVINCE_ADMIN';
  regionId?: string | null;
  provinceId?: string | null;
}

export interface FilterOptionItem {
  id: string;
  name: string;
}

export interface FilterOptionsResponse {
  surveys: Array<{ id: string; title: string }>;
  customerTypes: FilterOptionItem[];
  regions: FilterOptionItem[];
  provinces: FilterOptionItem[];
  districts: FilterOptionItem[];
  villages: FilterOptionItem[];
  userScope: UserScope;
}

export interface KpiResponse {
  totalResponses: number;
  totalResponsesDelta: number | null;
  averageRating: number;
  averageRatingDelta: number | null;
  activeSurvey: { id: string; title: string; isActive: boolean } | null;
  coverageByProvince: {
    covered: number;
    total: number;
    percentage: number;
  };
  responseToday: number;
  generatedAt: string;
}

export interface HeatmapItem {
  id: string;
  name: string;
  normalizedIntensity: number;
  totalResponses: number;
  averageRating: number | null;
  parentId?: string | null;
  parentName?: string | null;
}

export interface GeographicHeatmapResponse {
  level: string;
  items: HeatmapItem[];
}

export interface TrendItem {
  period: string;
  periodLabel: string;
  averageRating: number | null;
  totalResponses: number;
  movingAverage3: number | null;
}

export interface SatisfactionTrendResponse {
  groupBy: string;
  series: TrendItem[];
  generatedAt: string;
}

export interface QuestionScore {
  id: string;
  text: string;
  averageRating: number;
  compareRating?: number | null;
}

export interface SectionScore {
  id: string;
  title: string;
  score: number;
  questionCount: number;
  questions: QuestionScore[];
  compareRating?: number | null;
}

export interface SectionScoresResponse {
  surveyId: string;
  sections: SectionScore[];
}

export interface DashboardFilters {
  surveyId: string;
  startDate: string | null;
  endDate: string | null;
  regionId: string;
  provinceId: string;
  districtId: string;
  villageId: string;
}

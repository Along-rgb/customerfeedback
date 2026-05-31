export interface ReportFilters {
  surveyId: string;
  startDate: string | null;
  endDate: string | null;
  regionId: string;
  provinceId: string;
  districtId: string;
  villageId: string;
}

export interface OverallSummaryBySection {
  sectionId: string;
  sectionTitle: string;
  averageRating: number;
  questionCount: number;
}

export interface OverallSummaryResponse {
  surveyTitle: string;
  averageRating: number;
  totalResponses: number;
  ratingDistribution: Record<string, number>;
  bySection: OverallSummaryBySection[];
  generatedAt: string;
}

export interface GeographicBreakdownItem {
  id: string;
  name: string;
  parentName?: string | null;
  totalResponses: number;
  averageRating: number;
  responseGrowth: number | null;
}

export interface GeographicBreakdownResponse {
  level: 'region' | 'province' | 'district' | 'village';
  data: GeographicBreakdownItem[];
  total: number;
  generatedAt: string;
}

export interface CustomerTypeAnalysisItem {
  customerTypeId: string;
  customerTypeName: string;
  totalResponses: number;
  averageRating: number;
  ratingDistribution: Record<string, number>;
  totalMonoPhaseMeter: number;
  totalThreePhaseMeter: number;
  totalTransformer100kVA: number;
}

export interface CustomerTypeAnalysisResponse {
  customerTypes: CustomerTypeAnalysisItem[];
  generatedAt: string;
}

export interface QuestionDetailOption {
  optionId: string;
  text: string;
  count: number;
  percentage: number;
}

export interface QuestionDetailQuestion {
  questionId: string;
  questionText: string;
  type: string;
  order: number;
  totalAnswered: number;
  skipped: number;
  options?: QuestionDetailOption[];
  textAnswers?: string[];
}

export interface QuestionDetailSection {
  sectionId: string;
  sectionTitle: string;
  order: number;
  questions: QuestionDetailQuestion[];
}

export interface QuestionDetailResponse {
  surveyId: string;
  sections: QuestionDetailSection[];
  generatedAt: string;
}

export interface SectionGraphChartData {
  questionId: string;
  questionText: string;
  averageScore: number;
  answerCount: number;
}

export interface SectionGraphResponse {
  sectionTitle: string;
  totalResponses: number;
  chartData: SectionGraphChartData[];
}

export type ReportTab = 'overall' | 'geographic' | 'customer-type' | 'question-detail' | 'section-graph';

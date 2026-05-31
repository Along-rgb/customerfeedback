import { z } from 'zod';

export const reportFiltersSchema = z.object({
  surveyId: z.string(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  regionId: z.string(),
  provinceId: z.string(),
  districtId: z.string(),
  villageId: z.string(),
});

export const overallSummaryBySectionSchema = z.object({
  sectionId: z.string(),
  sectionTitle: z.string(),
  averageRating: z.number(),
  questionCount: z.number().int().nonnegative(),
});

export const overallSummaryResponseSchema = z.object({
  surveyTitle: z.string(),
  averageRating: z.number(),
  totalResponses: z.number().int().nonnegative(),
  ratingDistribution: z.record(z.string(), z.number()),
  bySection: z.array(overallSummaryBySectionSchema),
  generatedAt: z.string(),
});

export const geographicBreakdownItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  parentName: z.string().nullable().optional(),
  totalResponses: z.number().int().nonnegative(),
  averageRating: z.number(),
  responseGrowth: z.number().nullable(),
});

export const geographicBreakdownResponseSchema = z.object({
  level: z.enum(['region', 'province', 'district', 'village']),
  data: z.array(geographicBreakdownItemSchema),
  total: z.number().int().nonnegative(),
  generatedAt: z.string(),
});

export const customerTypeAnalysisItemSchema = z.object({
  customerTypeId: z.string(),
  customerTypeName: z.string(),
  totalResponses: z.number().int().nonnegative(),
  averageRating: z.number(),
  ratingDistribution: z.record(z.string(), z.number()),
  totalMonoPhaseMeter: z.number().int().nonnegative(),
  totalThreePhaseMeter: z.number().int().nonnegative(),
  totalTransformer100kVA: z.number().int().nonnegative(),
});

export const customerTypeAnalysisResponseSchema = z.object({
  customerTypes: z.array(customerTypeAnalysisItemSchema),
  generatedAt: z.string(),
});

export const questionDetailOptionSchema = z.object({
  optionId: z.string(),
  text: z.string(),
  count: z.number().int().nonnegative(),
  percentage: z.number(),
});

export const questionDetailQuestionSchema = z.object({
  questionId: z.string(),
  questionText: z.string(),
  type: z.string(),
  order: z.number().int(),
  totalAnswered: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative(),
  options: z.array(questionDetailOptionSchema).optional(),
  textAnswers: z.array(z.string()).optional(),
});

export const questionDetailSectionSchema = z.object({
  sectionId: z.string(),
  sectionTitle: z.string(),
  order: z.number().int(),
  questions: z.array(questionDetailQuestionSchema),
});

export const questionDetailResponseSchema = z.object({
  surveyId: z.string(),
  sections: z.array(questionDetailSectionSchema),
  generatedAt: z.string(),
});

export const sectionGraphChartDataSchema = z.object({
  questionId: z.string(),
  questionText: z.string(),
  averageScore: z.number(),
  answerCount: z.number().int().nonnegative(),
});

export const sectionGraphResponseSchema = z.object({
  sectionTitle: z.string(),
  totalResponses: z.number().int().nonnegative(),
  chartData: z.array(sectionGraphChartDataSchema),
});

export type ValidatedOverallSummaryResponse = z.infer<typeof overallSummaryResponseSchema>;
export type ValidatedGeographicBreakdownResponse = z.infer<typeof geographicBreakdownResponseSchema>;
export type ValidatedCustomerTypeAnalysisResponse = z.infer<typeof customerTypeAnalysisResponseSchema>;
export type ValidatedQuestionDetailResponse = z.infer<typeof questionDetailResponseSchema>;
export type ValidatedSectionGraphResponse = z.infer<typeof sectionGraphResponseSchema>;
export type ValidatedReportFilters = z.infer<typeof reportFiltersSchema>;

import { z } from 'zod';

export const filterOptionItemSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const userScopeSchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN']),
  regionId: z.string().nullable().optional(),
  provinceId: z.string().nullable().optional(),
});

export const filterOptionsResponseSchema = z.object({
  surveys: z.array(z.object({ id: z.string(), title: z.string() })),
  customerTypes: z.array(filterOptionItemSchema),
  regions: z.array(filterOptionItemSchema),
  provinces: z.array(filterOptionItemSchema),
  districts: z.array(filterOptionItemSchema),
  villages: z.array(filterOptionItemSchema),
  userScope: userScopeSchema,
});

export const kpiResponseSchema = z.object({
  totalResponses: z.number().int().nonnegative(),
  totalResponsesDelta: z.number().nullable(),
  averageRating: z.number(),
  averageRatingDelta: z.number().nullable(),
  activeSurvey: z
    .object({
      id: z.string(),
      title: z.string(),
      isActive: z.boolean(),
    })
    .nullable(),
  coverageByProvince: z.object({
    covered: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    percentage: z.number(),
  }),
  responseToday: z.number().int().nonnegative(),
  generatedAt: z.string(),
});

export const heatmapItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  normalizedIntensity: z.number(),
  totalResponses: z.number().int().nonnegative(),
  averageRating: z.number().nullable(),
  parentId: z.string().nullable().optional(),
  parentName: z.string().nullable().optional(),
});

export const geographicHeatmapResponseSchema = z.object({
  level: z.string(),
  items: z.array(heatmapItemSchema),
});

export const trendItemSchema = z.object({
  period: z.string(),
  periodLabel: z.string(),
  averageRating: z.number().nullable(),
  totalResponses: z.number().int().nonnegative(),
  movingAverage3: z.number().nullable(),
});

export const satisfactionTrendResponseSchema = z.object({
  groupBy: z.string(),
  series: z.array(trendItemSchema),
  generatedAt: z.string(),
});

export const questionScoreSchema = z.object({
  id: z.string(),
  text: z.string(),
  averageRating: z.number(),
  compareRating: z.number().nullable().optional(),
});

export const sectionScoreSchema = z.object({
  id: z.string(),
  title: z.string(),
  score: z.number(),
  questionCount: z.number().int().nonnegative(),
  questions: z.array(questionScoreSchema),
  compareRating: z.number().nullable().optional(),
});

export const sectionScoresResponseSchema = z.object({
  surveyId: z.string(),
  sections: z.array(sectionScoreSchema),
});

export const dashboardFiltersSchema = z.object({
  surveyId: z.string(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  regionId: z.string(),
  provinceId: z.string(),
  districtId: z.string(),
  villageId: z.string(),
});

export type ValidatedKpiResponse = z.infer<typeof kpiResponseSchema>;
export type ValidatedGeographicHeatmapResponse = z.infer<typeof geographicHeatmapResponseSchema>;
export type ValidatedSatisfactionTrendResponse = z.infer<typeof satisfactionTrendResponseSchema>;
export type ValidatedSectionScoresResponse = z.infer<typeof sectionScoresResponseSchema>;
export type ValidatedDashboardFilters = z.infer<typeof dashboardFiltersSchema>;

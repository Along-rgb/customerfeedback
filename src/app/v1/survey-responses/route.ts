import { NextResponse } from 'next/server';
import { z } from 'zod';
import { addSurveyResponse, listSurveyResponses } from '@/services/v1/survey-responses.service';

const surveyResponseSchema = z.object({
  surveyId: z.string().min(1),
  customerNumber: z.string().min(1),
  customerType: z.string().min(1),
  monoPhaseMeterCount: z.number().int().nonnegative(),
  threePhaseMeterCount: z.number().int().nonnegative(),
  transformer100kVA: z.number().int().nonnegative(),
  regionId: z.string().optional().nullable(),
  provinceId: z.string().min(1),
  districtId: z.string().min(1),
  villageId: z.string().min(1),
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      textValue: z.string().optional().nullable(),
      ratingValue: z.number().int().optional().nullable(),
      selectedOptions: z
        .array(z.object({ optionId: z.string().min(1) }))
        .optional(),
    }),
  ),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page') ?? '1');
  const limit = Number(url.searchParams.get('limit') ?? '10');
  const surveyId = url.searchParams.get('surveyId') ?? undefined;
  const provinceId = url.searchParams.get('provinceId') ?? undefined;
  const customerType = url.searchParams.get('customerType') ?? undefined;

  const result = listSurveyResponses({ page, limit, surveyId, provinceId, customerType });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = surveyResponseSchema.safeParse(body);

  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid survey response payload', details: parseResult.error.format() }, { status: 400 });
  }

  const created = addSurveyResponse(parseResult.data);
  return NextResponse.json(created, { status: 201 });
}

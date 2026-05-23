import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSurvey, listSurveys } from '@/services/v1/surveys.service';

const optionSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1),
  value: z.string().min(1),
  order: z.number().int().nonnegative(),
});

const questionSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(1),
  type: z.enum(['RATING', 'TEXT', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE']),
  isRequired: z.boolean().optional().default(false),
  order: z.number().int().nonnegative(),
  options: z.array(optionSchema).optional(),
});

const sectionSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
  order: z.number().int().nonnegative(),
  questions: z.array(questionSchema).min(1),
});

const surveySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  isActive: z.boolean().optional().default(true),
  sections: z.array(sectionSchema).min(1),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page') ?? '1');
  const limit = Number(url.searchParams.get('limit') ?? '10');
  const isActiveParam = url.searchParams.get('isActive');
  const isActive = isActiveParam === null ? undefined : isActiveParam === 'true';

  const result = listSurveys({ page, limit, isActive });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = surveySchema.safeParse(body);

  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid survey payload', details: parseResult.error.format() }, { status: 400 });
  }

  const created = createSurvey(parseResult.data);
  return NextResponse.json(created, { status: 201 });
}

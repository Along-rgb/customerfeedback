import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { responsesService } from '@/services/responses.service';
import { formsService } from '@/services/forms.service';

const submitSchema = z.object({
  formId: z.string(),
  formVersion: z.number().int().nonnegative(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      value: z.union([z.string(), z.array(z.string()), z.number(), z.null()]),
    }),
  ),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const form = formsService.get(parsed.data.formId);
  if (!form) return NextResponse.json({ error: 'Form not found' }, { status: 404 });

  const saved = responsesService.add({
    id: nanoid(10),
    formId: parsed.data.formId,
    formVersion: parsed.data.formVersion,
    submittedAt: new Date().toISOString(),
    answers: parsed.data.answers,
  });
  return NextResponse.json(saved);
}

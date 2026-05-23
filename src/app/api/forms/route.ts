import { NextResponse } from 'next/server';
import { formsService } from '@/services/forms.service';
import { formDefinitionSchema } from '@/modules/form-builder/schemas/question.schema';

export async function GET() {
  return NextResponse.json(formsService.list());
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = formDefinitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const payload = {
    ...parsed.data,
    sections: parsed.data.sections ?? [],
  };
  const saved = formsService.upsert(payload);
  return NextResponse.json(saved);
}

import { NextResponse } from 'next/server';
import { formsService } from '@/services/forms.service';

export async function POST(_req: Request, ctx: { params: Promise<{ formId: string }> }) {
  const { formId } = await ctx.params;
  const updated = formsService.publish(formId);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getVillageById, updateVillage } from '@/services/v1/geography.service';

const updateVillageSchema = z.object({
  name: z.string().optional(),
  regionId: z.string().optional(),
  provinceId: z.string().optional(),
  districtId: z.string().optional(),
});

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const item = getVillageById(params.id);
  if (!item) {
    return NextResponse.json({ error: 'Village not found' }, { status: 404 });
  }

  return NextResponse.json(item);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = await request.json();
  const result = updateVillageSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: 'Invalid update payload', details: result.error.format() }, { status: 400 });
  }

  const updated = updateVillage(params.id, result.data);
  if (!updated) {
    return NextResponse.json({ error: 'Village not found' }, { status: 404 });
  }

  return NextResponse.json(updated);
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createVillage, listVillages } from '@/services/v1/geography.service';

const createVillageSchema = z.object({
  name: z.string().min(1),
  regionId: z.string().min(1),
  provinceId: z.string().min(1),
  districtId: z.string().min(1),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const regionId = url.searchParams.get('regionId') ?? undefined;
  const provinceId = url.searchParams.get('provinceId') ?? undefined;
  const districtId = url.searchParams.get('districtId') ?? undefined;

  return NextResponse.json(listVillages(regionId, provinceId, districtId));
}

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = createVillageSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid village payload', details: parseResult.error.format() }, { status: 400 });
  }

  const created = createVillage(parseResult.data);
  return NextResponse.json(created, { status: 201 });
}

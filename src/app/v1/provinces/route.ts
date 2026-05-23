import { NextResponse } from 'next/server';
import { listProvinces } from '@/services/v1/geography.service';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const regionId = url.searchParams.get('regionId') ?? undefined;
  return NextResponse.json(listProvinces(regionId));
}

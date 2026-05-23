import { NextResponse } from 'next/server';
import { listDistricts } from '@/services/v1/geography.service';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const provinceId = url.searchParams.get('provinceId') ?? undefined;
  return NextResponse.json(listDistricts(provinceId));
}

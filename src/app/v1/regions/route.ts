import { NextResponse } from 'next/server';
import { listRegions } from '@/services/v1/geography.service';

export async function GET() {
  return NextResponse.json(listRegions());
}

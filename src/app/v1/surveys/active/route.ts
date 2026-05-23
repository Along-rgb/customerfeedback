import { NextResponse } from 'next/server';
import { getActiveSurveys } from '@/services/v1/surveys.service';

export async function GET() {
  return NextResponse.json(getActiveSurveys());
}

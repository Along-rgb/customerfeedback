import { NextResponse } from 'next/server';
import { ENV } from '@/config/env';

/**
 * Health Check Endpoint for Production Monitoring
 * Used by Docker, PM2, or external uptime monitors.
 */
export async function GET() {
  const hasApiUrl = Boolean(ENV.API_BASE_URL);

  const status = {
    status: hasApiUrl ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      env: hasApiUrl ? 'pass' : 'fail',
    },
  };

  const httpStatus = hasApiUrl ? 200 : 503;

  return NextResponse.json(status, { status: httpStatus });
}

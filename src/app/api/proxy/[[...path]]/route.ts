import { NextRequest, NextResponse } from 'next/server';
import { ENV } from '@/config/env';

const API_BASE_URL = ENV.API_BASE_URL;

async function proxyRequest(req: NextRequest, method: string) {
  if (!API_BASE_URL) {
    return NextResponse.json(
      { error: 'Missing NEXT_PUBLIC_API_BASE_URL environment variable' },
      { status: 500 },
    );
  }

  const { pathname, search } = req.nextUrl;
  const apiPath = pathname.replace(/^\/api\/proxy/, '');
  const targetUrl = `${API_BASE_URL}${apiPath}${search}`;

  const headers = new Headers();
  req.headers.forEach((value, key) => {
    if (key !== 'host' && key !== 'connection' && key !== 'content-length') {
      headers.set(key, value);
    }
  });

  const body = ['GET', 'HEAD'].includes(method) ? undefined : await req.text();

  try {
    const res = await fetch(targetUrl, {
      method,
      headers,
      body,
    });

    const responseHeaders = new Headers();
    res.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== 'content-encoding' && lower !== 'transfer-encoding') {
        responseHeaders.set(key, value);
      }
    });

    const contentType = res.headers.get('content-type') || '';
    const isBinary =
      contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') ||
      contentType.includes('application/vnd.ms-excel') ||
      contentType.includes('application/octet-stream') ||
      contentType.includes('application/pdf') ||
      contentType.includes('image/');

    const responseBody = isBinary ? await res.arrayBuffer() : await res.text();

    return new NextResponse(responseBody, {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown proxy error';
    console.error('[Proxy Error]', targetUrl, message);
    return NextResponse.json(
      { error: `Proxy request failed: ${message}` },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  return proxyRequest(req, 'GET');
}

export async function POST(req: NextRequest) {
  return proxyRequest(req, 'POST');
}

export async function PATCH(req: NextRequest) {
  return proxyRequest(req, 'PATCH');
}

export async function PUT(req: NextRequest) {
  return proxyRequest(req, 'PUT');
}

export async function DELETE(req: NextRequest) {
  return proxyRequest(req, 'DELETE');
}

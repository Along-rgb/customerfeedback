import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createUser, listUsers } from '@/services/v1/users.service';

const createUserSchema = z.object({
  username: z.string().min(1),
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(6),
  role: z.enum(['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN']),
  regionId: z.string().nullable().optional(),
  provinceId: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page') ?? '1');
  const limit = Number(url.searchParams.get('limit') ?? '10');
  const role = url.searchParams.get('role') as 'SUPER_ADMIN' | 'REGION_ADMIN' | 'PROVINCE_ADMIN' | null;
  const isActiveParam = url.searchParams.get('isActive');
  const isActive = isActiveParam === null ? undefined : isActiveParam === 'true';
  const search = url.searchParams.get('search') ?? undefined;

  const result = listUsers({
    page,
    limit,
    role: role ?? undefined,
    isActive,
    search,
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = createUserSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid user payload', details: parseResult.error.format() }, { status: 400 });
  }

  const created = createUser(parseResult.data);
  return NextResponse.json(created, { status: 201 });
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/v1/auth';
import { updateUserRole } from '@/services/v1/users.service';

const updateRoleSchema = z.object({
  role: z.enum(['SUPER_ADMIN', 'REGION_ADMIN', 'PROVINCE_ADMIN']),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parseResult = updateRoleSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid request payload', details: parseResult.error.format() }, { status: 400 });
  }

  const updated = updateUserRole(params.id, parseResult.data.role);
  if (!updated) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json(updated);
}

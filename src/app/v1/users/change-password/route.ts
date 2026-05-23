import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/v1/auth';
import { changePassword } from '@/services/v1/users.service';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parseResult = changePasswordSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid request payload', details: parseResult.error.format() }, { status: 400 });
  }

  const success = changePassword(user.id, parseResult.data.currentPassword, parseResult.data.newPassword);
  if (!success) {
    return NextResponse.json({ error: 'Current password does not match' }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

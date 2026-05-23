import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/v1/auth';
import { resetPassword } from '@/services/v1/users.service';

const resetPasswordSchema = z.object({
  newPassword: z.string().min(6),
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parseResult = resetPasswordSchema.safeParse(body);
  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid request payload', details: parseResult.error.format() }, { status: 400 });
  }

  const success = resetPassword(params.id, parseResult.data.newPassword);
  if (!success) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

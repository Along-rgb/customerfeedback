import { NextResponse } from 'next/server';
import { z } from 'zod';
import { loginUser } from '@/services/v1/auth.service';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parseResult = loginSchema.safeParse(body);

  if (!parseResult.success) {
    return NextResponse.json({ error: 'Invalid login payload' }, { status: 400 });
  }

  const auth = await loginUser(parseResult.data.email, parseResult.data.password);

  if (!auth) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  return NextResponse.json({
    token: auth.token,
    access_token: auth.token,
    user: auth.user,
  });
}

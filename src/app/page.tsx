import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

function getRoleFromToken(token: string): string | null {
  try {
    const [, payloadBase64] = token.split('.');
    if (!payloadBase64) return null;

    const payloadJson = Buffer.from(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf-8');
    const payload = JSON.parse(payloadJson) as { role?: string };
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('edi_access_token')?.value;

  if (!token) {
    redirect('/login');
  }

  const role = getRoleFromToken(token);

  if (role === 'SUPER_ADMIN') {
    redirect('/All');
  }

  redirect('/analytics');
}

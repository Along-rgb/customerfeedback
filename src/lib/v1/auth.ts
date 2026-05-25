import { getUserByToken } from '@/services/v1/auth.service';

export function getBearerToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;
  return authHeader.slice(7);
}

export async function getAuthenticatedUser(request: Request) {
  const token = getBearerToken(request);
  if (!token) {
    return null;
  }

  return await getUserByToken(token);
}

import { getUserByToken } from '@/services/v1/auth.service';

export function getBearerToken(request: Request): string | null {
  const authorization = request.headers.get('Authorization') ?? request.headers.get('authorization');
  if (!authorization) return null;
  const matches = authorization.match(/^Bearer\s+(.+)$/i);
  return matches ? matches[1] : null;
}

export async function getAuthenticatedUser(request: Request) {
  const token = getBearerToken(request);
  if (!token) {
    return null;
  }

  return await getUserByToken(token);
}

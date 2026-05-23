import { v1db, generateId } from '@/services/v1/db';
import type { User } from '@/types/v1';

export interface AuthSession {
  token: string;
  user: User;
}

export async function loginUser(email: string, password: string): Promise<AuthSession | null> {
  const matchedUser = Array.from(v1db.users.values()).find(
    (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password && user.isActive,
  );

  if (!matchedUser) {
    return null;
  }

  const token = generateId();
  v1db.sessions.set(token, matchedUser.id);

  return {
    token,
    user: matchedUser,
  };
}

export async function getUserByToken(token: string): Promise<User | null> {
  const userId = v1db.sessions.get(token);
  if (!userId) {
    return null;
  }

  return v1db.users.get(userId) ?? null;
}

export function revokeToken(token: string) {
  v1db.sessions.delete(token);
}

export async function refreshSession(token: string): Promise<string | null> {
  const user = await getUserByToken(token);
  if (!user) {
    return null;
  }

  const nextToken = generateId();
  v1db.sessions.delete(token);
  v1db.sessions.set(nextToken, user.id);

  return nextToken;
}

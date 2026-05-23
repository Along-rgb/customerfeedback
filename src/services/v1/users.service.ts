import { v1db, generateId, currentTimestamp } from '@/services/v1/db';
import type { PaginatedResponse, User, UserRole } from '@/types/v1';

export interface ListUsersArgs {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  search?: string;
}

export function listUsers({ page = 1, limit = 10, role, isActive, search }: ListUsersArgs): PaginatedResponse<User> {
  let users = Array.from(v1db.users.values());

  if (role) {
    users = users.filter((user) => user.role === role);
  }

  if (typeof isActive === 'boolean') {
    users = users.filter((user) => user.isActive === isActive);
  }

  if (search) {
    const normalized = search.toLowerCase();
    users = users.filter(
      (user) =>
        user.name.toLowerCase().includes(normalized) ||
        user.email.toLowerCase().includes(normalized) ||
        user.username.toLowerCase().includes(normalized),
    );
  }

  const total = users.length;
  const start = (page - 1) * limit;
  const data = users.slice(start, start + limit);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export function getUserById(id: string): User | null {
  return v1db.users.get(id) ?? null;
}

export function createUser(input: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
  const id = generateId();
  const now = currentTimestamp();
  const item: User = {
    ...input,
    id,
    createdAt: now,
    updatedAt: now,
  };

  v1db.users.set(id, item);
  return item;
}

export function changePassword(userId: string, currentPassword: string, newPassword: string): boolean {
  const user = v1db.users.get(userId);
  if (!user || user.password !== currentPassword) {
    return false;
  }

  v1db.users.set(userId, {
    ...user,
    password: newPassword,
    updatedAt: currentTimestamp(),
  });
  return true;
}

export function resetPassword(userId: string, newPassword: string): boolean {
  const user = v1db.users.get(userId);
  if (!user) {
    return false;
  }

  v1db.users.set(userId, {
    ...user,
    password: newPassword,
    updatedAt: currentTimestamp(),
  });
  return true;
}

export function updateUserRole(userId: string, role: UserRole): User | null {
  const user = v1db.users.get(userId);
  if (!user) return null;

  const updated: User = {
    ...user,
    role,
    updatedAt: currentTimestamp(),
  };

  v1db.users.set(userId, updated);
  return updated;
}

export function updateUserStatus(userId: string, isActive: boolean): User | null {
  const user = v1db.users.get(userId);
  if (!user) return null;

  const updated: User = {
    ...user,
    isActive,
    updatedAt: currentTimestamp(),
  };

  v1db.users.set(userId, updated);
  return updated;
}

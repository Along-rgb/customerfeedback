import { v1db, generateId, currentTimestamp } from '@/services/v1/db';
import type { CustomerType } from '@/types/v1';

export function listCustomerTypes(): CustomerType[] {
  return Array.from(v1db.customerTypes.values());
}

export function getCustomerTypeById(id: string): CustomerType | null {
  return v1db.customerTypes.get(id) ?? null;
}

export function createCustomerType(input: Omit<CustomerType, 'id' | 'createdAt' | 'updatedAt'>): CustomerType {
  const id = generateId();
  const now = currentTimestamp();
  const item: CustomerType = {
    ...input,
    id,
    createdAt: now,
    updatedAt: now,
  };

  v1db.customerTypes.set(id, item);
  return item;
}

export function updateCustomerType(id: string, updates: Partial<Omit<CustomerType, 'id' | 'createdAt' | 'updatedAt'>>): CustomerType | null {
  const existing = v1db.customerTypes.get(id);
  if (!existing) return null;

  const updated: CustomerType = {
    ...existing,
    ...updates,
    updatedAt: currentTimestamp(),
  };

  v1db.customerTypes.set(id, updated);
  return updated;
}

export function deleteCustomerType(id: string): boolean {
  return v1db.customerTypes.delete(id);
}

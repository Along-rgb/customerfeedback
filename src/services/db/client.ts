import type { FormDefinition } from '@/types/form';
import type { FormResponse } from '@/types/response';

/**
 * In-memory mock DB. Replace with Prisma/Drizzle/Supabase later.
 * Persisted across hot-reloads in dev via globalThis.
 */
type Store = {
  forms: Map<string, FormDefinition>;
  responses: Map<string, FormResponse[]>;
};

const g = globalThis as unknown as { __EDI_STORE__?: Store };

export const db: Store =
  g.__EDI_STORE__ ?? (g.__EDI_STORE__ = { forms: new Map(), responses: new Map() });

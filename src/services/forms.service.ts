import { db } from '@/services/db/client';
import type { FormDefinition } from '@/types/form';

export const formsService = {
  list(): FormDefinition[] {
    return Array.from(db.forms.values()).sort(
      (a, b) => +new Date(b.meta.updatedAt) - +new Date(a.meta.updatedAt)
    );
  },

  get(id: string): FormDefinition | undefined {
    return db.forms.get(id);
  },

  upsert(form: FormDefinition): FormDefinition {
    const next: FormDefinition = {
      ...form,
      meta: { ...form.meta, updatedAt: new Date().toISOString() },
    };
    db.forms.set(next.meta.id, next);
    return next;
  },

  publish(id: string): FormDefinition | undefined {
    const f = db.forms.get(id);
    if (!f) return;
    const next: FormDefinition = {
      ...f,
      meta: {
        ...f.meta,
        isPublished: true,
        version: f.meta.version + 1,
        updatedAt: new Date().toISOString(),
      },
    };
    db.forms.set(id, next);
    return next;
  },

  remove(id: string): void {
    db.forms.delete(id);
    db.responses.delete(id);
  },
};

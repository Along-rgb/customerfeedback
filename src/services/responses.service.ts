import { db } from '@/services/db/client';
import type { FormResponse } from '@/types/response';

export const responsesService = {
  listByForm(formId: string): FormResponse[] {
    return db.responses.get(formId) ?? [];
  },

  add(response: FormResponse): FormResponse {
    const list = db.responses.get(response.formId) ?? [];
    list.push(response);
    db.responses.set(response.formId, list);
    return response;
  },
};

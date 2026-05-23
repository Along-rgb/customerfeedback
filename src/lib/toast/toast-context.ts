'use client';

import { createContext, RefObject, useContext } from 'react';
import type { Toast } from 'primereact/toast';

export const ToastContext = createContext<RefObject<Toast | null> | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx?.current ?? null;
}

'use client';

import { PrimeReactProvider } from 'primereact/api';
import { ReactNode, useRef } from 'react';
import { Toast } from 'primereact/toast';
import { ToastContext } from '@/lib/toast/toast-context';
import { AuthGuard } from '@/lib/rbac/AuthGuard';

export default function Providers({ children }: { children: ReactNode }) {
  const toastRef = useRef<Toast>(null);

  return (
    <PrimeReactProvider value={{ ripple: true, inputStyle: 'outlined' }}>
      <ToastContext.Provider value={toastRef}>
        <Toast ref={toastRef} position="top-right" />
        <AuthGuard>{children}</AuthGuard>
      </ToastContext.Provider>
    </PrimeReactProvider>
  );
}

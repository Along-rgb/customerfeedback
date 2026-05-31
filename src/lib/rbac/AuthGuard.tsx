'use client';

import { useEffect, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getAuthToken, getAuthUser, onAuthChange } from '@/lib/auth';
import { isPublicRoute, isRouteAllowed } from './config';

interface Props {
  children: React.ReactNode;
}

export function AuthGuard({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  const checkAuth = useCallback(() => {
    if (isPublicRoute(pathname)) {
      setAuthorized(true);
      return;
    }

    const token = getAuthToken();
    const user = getAuthUser();

    if (!token || !user) {
      setAuthorized(false);
      router.replace('/login');
      return;
    }

    if (!isRouteAllowed(pathname, user.role)) {
      setAuthorized(false);
      router.replace('/unauthorized');
      return;
    }

    setAuthorized(true);
  }, [pathname, router]);

  useEffect(() => {
    checkAuth();
    const unsubscribe = onAuthChange(() => checkAuth());
    return unsubscribe;
  }, [checkAuth]);

  if (authorized === null) {
    return (
      <div className="flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
      </div>
    );
  }

  if (!authorized) return null;

  return <>{children}</>;
}

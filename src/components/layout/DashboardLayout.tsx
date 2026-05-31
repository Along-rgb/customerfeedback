'use client';

import type { ReactNode } from 'react';
import { Topbar } from './Topbar';
import { AnalyticsSidebar } from './AnalyticsSidebar';

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell" style={{ flexDirection: 'row' }}>
      <AnalyticsSidebar />
      <div className="flex flex-column" style={{ flex: 1, minWidth: 0, marginLeft: 260 }}>
        <Topbar />
        {children}
      </div>
    </div>
  );
}

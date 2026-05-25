'use client';

import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';

export default function CustomerTypesSettingsPage() {
  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ສ້າງປະເພດຜູ້ໃຊ້ງານ</h1>
          <p>ຢູ່ໃນຂະບວນການພັດທະນາ</p>
        </main>
      </div>
    </div>
  );
}

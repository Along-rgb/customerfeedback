'use client';

import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { LocationFormSelect } from '@/modules/analytics/components/LocationFormSelect';
import { formsService } from '@/services/forms.service';

export const dynamic = 'force-dynamic';

export default function AllPage() {
  const forms = formsService.list();

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ການສັງລວມແບບຟອມສອບຖາມທັງໝົດເພື່ອການປະເມີນຂໍ້ມູນ</h1>
          <LocationFormSelect forms={forms} />
        </main>
      </div>
    </div>
  );
}

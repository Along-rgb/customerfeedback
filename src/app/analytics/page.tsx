import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { FormSelectDropdown } from '@/modules/analytics/components/FormSelectDropdown';
import { formsService } from '@/services/forms.service';

export const dynamic = 'force-dynamic';

export default function AnalyticsOverviewPage() {
  const forms = formsService.list();

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ການວິເຄາະທັງໝົດ</h1>
          <FormSelectDropdown forms={forms} />
        </main>
      </div>
    </div>
  );
}

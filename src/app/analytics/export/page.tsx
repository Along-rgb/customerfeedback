import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';

export default function AnalyticsExportPage() {
  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ສົ່ງອອກ</h1>
          <p>ຫນ້ານີ້ແມ່ນເວລາສໍາລັບການສົ່ງອອກຂໍ້ມູນການວິເຄາະ.</p>
        </main>
      </div>
    </div>
  );
}

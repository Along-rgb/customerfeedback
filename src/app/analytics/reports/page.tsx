import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';

export default function AnalyticsReportsPage() {
  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ລາຍງານ</h1>
          <p>ຫນ້າລາຍງານນີ້ແມ່ນເວລາສະແດງຂໍ້ມູນລາຍງານ ແລະຕົວເລືອກທີ່ກ່ອນໜ້າ.</p>
        </main>
      </div>
    </div>
  );
}

'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ReportFilterPanel } from '@/features/reports/components/ReportFilterPanel';
import { OverallSummaryReport } from '@/features/reports/components/OverallSummaryReport';
import { GeographicBreakdownReport } from '@/features/reports/components/GeographicBreakdownReport';
import { CustomerTypeAnalysisReport } from '@/features/reports/components/CustomerTypeAnalysisReport';
import { QuestionDetailReport } from '@/features/reports/components/QuestionDetailReport';
import { SectionGraphReport } from '@/features/reports/components/SectionGraphReport';
import { ResponseListTable } from '@/features/reports/components/ResponseListTable';
import { ExportModal } from '@/features/reports/components/ExportModal';
import { useReports } from '../hooks/useReports';

const TAB_CONFIG: { key: 'overall' | 'geographic' | 'customer-type' | 'question-detail' | 'section-graph'; label: string; icon: string }[] = [
  { key: 'overall', label: 'ສະຫຼຸບຄວາມພຶງພໍໃຈ', icon: 'pi pi-star-fill' },
  { key: 'geographic', label: 'ຕາມພື້ນທີ່', icon: 'pi pi-map-marker' },
  { key: 'customer-type', label: 'ຕາມປະເພດຜູ້ຊົມໃຊ້', icon: 'pi pi-users' },
  { key: 'question-detail', label: 'ລາຍລະອຽດຄຳຖາມ', icon: 'pi pi-list' },
  { key: 'section-graph', label: 'ວິເຄາະຕາມ section', icon: 'pi pi-chart-bar' },
];

export function ReportsClient() {
  const {
    activeTab,
    setActiveTab,
    filters,
    setFilters,
    selectedSectionId,
    setSelectedSectionId,
    overallData,
    geoData,
    customerData,
    questionData,
    sectionGraphData,
    responseListData,
    customerTypes,
    provinces,
    loading,
    exportModalOpen,
    setExportModalOpen,
    handleExportOpen,
    handleExportConfirm,
    toast,
    handleFilterChange,
  } = useReports();

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{ margin: 0 }}>ລາຍງານ</h1>
        </div>

        <ReportFilterPanel
          filters={filters}
          onChange={setFilters}
          onExport={handleExportOpen}
          exportLoading={loading.export}
        />

        <ExportModal
          visible={exportModalOpen}
          onHide={() => setExportModalOpen(false)}
          onConfirm={handleExportConfirm}
          loading={loading.export}
        />

        {/* Tabs */}
        <div className="report-tab-list">
          {TAB_CONFIG.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`report-tab-btn${isActive ? ' report-tab-btn--active' : ''}`}
              >
                <i className={tab.icon} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Toast */}
        {toast && (
          <div
            style={{
              position: 'fixed',
              top: 80,
              right: 24,
              zIndex: 9999,
              padding: '12px 20px',
              borderRadius: 8,
              background: toast.type === 'success' ? '#d1fae5' : '#fee2e2',
              color: toast.type === 'success' ? '#065f46' : '#991b1b',
              fontWeight: 600,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          >
            {toast.message}
          </div>
        )}

        {/* Content */}
        <div style={{ marginTop: 8 }}>
          {activeTab === 'overall' && (
            <OverallSummaryReport data={overallData} loading={loading.overall} />
          )}
          {activeTab === 'geographic' && (
            <>
              <GeographicBreakdownReport
                data={geoData}
                filters={filters}
                onFilterChange={handleFilterChange}
                loading={loading.geo}
              />
              <div style={{ marginTop: 16 }}>
                <ResponseListTable
                  responses={responseListData}
                  customerTypes={customerTypes}
                  provinces={provinces}
                  loading={loading.responseList}
                />
              </div>
            </>
          )}
          {activeTab === 'customer-type' && (
            <CustomerTypeAnalysisReport data={customerData} loading={loading.customer} />
          )}
          {activeTab === 'question-detail' && (
            <QuestionDetailReport data={questionData} loading={loading.question} />
          )}
          {activeTab === 'section-graph' && (
            <SectionGraphReport
              data={sectionGraphData}
              loading={loading.sectionGraph}
              sections={overallData?.bySection ?? []}
              selectedSectionId={selectedSectionId}
              onSectionChange={setSelectedSectionId}
            />
          )}
        </div>
      </main>
    </DashboardLayout>
  );
}

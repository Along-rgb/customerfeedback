'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { FilterPanel } from '@/features/dashboard/components/FilterPanel';
import { KpiCards } from '@/features/dashboard/components/KpiCards';
import { GeographicHeatmap } from '@/features/dashboard/components/GeographicHeatmap';
import { SatisfactionTrend } from '@/features/dashboard/components/SatisfactionTrend';
import { SectionScoresAccordion } from '@/features/dashboard/components/SectionScoresAccordion';
import { useDashboard } from '../hooks/useDashboard';

export function DashboardClient() {
  const {
    filters,
    setFilters,
    kpi,
    heatmap,
    trend,
    sectionScores,
    provinceOptions,
    heatmapLevel,
    setHeatmapLevel,
    heatmapLevels,
    canCompareProvinces,
    trendGroupBy,
    setTrendGroupBy,
    compareProvinceId,
    setCompareProvinceId,
    loading,
    isAnyLoading,
  } = useDashboard();

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <div className="page-header">
          <h1 className="page-title">ການສັງລວມແບບຟອມສອບຖາມທັງໝົດ</h1>
          <p className="page-subtitle">
            ສຳຫຼວດ ແລະ ສັງລວມເພື່ອການປະເມີນຂໍ້ມູນຄວາມພຶງພໍໃຈຂອງລູກຄ້າ
          </p>
        </div>

        <div className="ds-section-gap">
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            loading={isAnyLoading}
          />

          <KpiCards data={kpi} loading={loading.kpi} />

          <div className="analytics-grid">
            <GeographicHeatmap
              data={heatmap}
              loading={loading.heatmap}
              level={heatmapLevel}
              onLevelChange={setHeatmapLevel}
              availableLevels={heatmapLevels}
            />
            <SatisfactionTrend
              data={trend}
              loading={loading.trend}
              groupBy={trendGroupBy}
              onGroupByChange={setTrendGroupBy}
            />
          </div>

          <SectionScoresAccordion
            data={sectionScores}
            loading={loading.sections}
            compareProvinceId={compareProvinceId}
            onCompareProvinceChange={setCompareProvinceId}
            provinceOptions={provinceOptions}
            allowCompare={canCompareProvinces}
          />
        </div>
      </main>
    </DashboardLayout>
  );
}

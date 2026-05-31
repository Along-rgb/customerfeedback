'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Dropdown } from 'primereact/dropdown';
import { useAnalytics } from '../hooks/useSurveyList';

export function AnalyticsClient() {
  const {
    surveys,
    selectedSurveyId,
    setSelectedSurveyId,
    responses,
    loading,
  } = useAnalytics();

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <h1>ການວິເຄາະທັງໝົດ</h1>

        <Dropdown
          value={selectedSurveyId}
          onChange={(e) => setSelectedSurveyId(e.value)}
          options={surveys.map((s) => ({ label: s.title, value: s.id }))}
          placeholder="ເລືອກແບບສຳຫຼວດ"
          className="w-full md:w-20rem mb-4"
          loading={loading}
        />

        {selectedSurveyId && (
          <div className="grid">
            <div className="col-12 md:col-4">
              <div className="card-surface">
                <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ຈຳນວນຄຳຕອບ</div>
                <div style={{ fontSize: '2rem', fontWeight: 700 }}>{responses.length}</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}

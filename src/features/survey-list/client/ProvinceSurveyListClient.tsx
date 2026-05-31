'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Dropdown } from 'primereact/dropdown';
import { useProvincess } from '../hooks/useProvinceSurveyList';

export function ProvincessClient() {
  const {
    surveys,
    selectedSurveyId,
    setSelectedSurveyId,
    responses,
    loading,
  } = useProvincess();

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <h1>ຄຳຕອບທັງໝົດ (ແຂວງ)</h1>

        <div className="flex gap-3 mb-4 flex-wrap">
          <Dropdown
            value={selectedSurveyId}
            onChange={(e) => setSelectedSurveyId(e.value)}
            options={surveys.map((s) => ({ label: s.title, value: s.id }))}
            placeholder="ເລືອກແບບສຳຫຼວດ"
            className="w-full md:w-15rem"
            loading={loading}
          />
        </div>

        {selectedSurveyId && (
          <div className="card-surface">
            <h3>ຈຳນວນຄຳຕອບ: {responses.length}</h3>
            {responses.length === 0 && <p style={{ color: 'var(--color-muted)' }}>ບໍ່ມີຂໍ້ມູນ</p>}
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}

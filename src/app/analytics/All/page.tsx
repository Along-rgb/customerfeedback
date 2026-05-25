'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService } from '@/lib/api/response.service';
import { geographyApiService } from '@/lib/api/geography.service';
import { getAuthUser } from '@/lib/auth';
import type { Survey, SurveyResponse, Region, Province } from '@/types/v1';
import { Dropdown } from 'primereact/dropdown';

export default function AllPage() {
  const user = getAuthUser();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState('');
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [selectedProvinceId, setSelectedProvinceId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      surveyApiService.list({ limit: 50 }),
      user?.role === 'SUPER_ADMIN' ? geographyApiService.listRegions() : Promise.resolve([]),
    ]).then(([surveyRes, regionList]) => {
      setSurveys(surveyRes.data);
      setRegions(regionList);
    }).finally(() => setLoading(false));
  }, [user?.role]);

  useEffect(() => {
    const regionId = typeof selectedRegionId === 'string' ? selectedRegionId : '';
    if (regionId && user?.role === 'SUPER_ADMIN') {
      geographyApiService.listProvinces(regionId).then((res) => {
        setProvinces(Array.isArray(res) ? res : []);
      });
      setSelectedProvinceId('');
    }
  }, [selectedRegionId, user?.role]);

  useEffect(() => {
    if (!selectedSurveyId) {
      setResponses([]);
      return;
    }
    const provinceId = typeof selectedProvinceId === 'string' ? selectedProvinceId : undefined;
    responseApiService.list({
      surveyId: selectedSurveyId,
      provinceId: provinceId || undefined,
      limit: 100,
    })
      .then((res) => setResponses(res.data))
      .catch(() => setResponses([]));
  }, [selectedSurveyId, selectedRegionId, selectedProvinceId]);

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
        <main className="app-main" style={{ flex: 1 }}>
          <h1>ການສັງລວມແບບຟອມສອບຖາມທັງໝົດເພື່ອການປະເມີນຂໍ້ມູນ</h1>

          <div className="flex gap-3 mb-4 flex-wrap">
            <Dropdown
              value={selectedSurveyId}
              onChange={(e) => setSelectedSurveyId(e.value)}
              options={surveys.map((s) => ({ label: s.title, value: s.id }))}
              placeholder="ເລືອກແບບສຳຫຼວດ"
              className="w-full md:w-15rem"
              loading={loading}
            />
            {user?.role === 'SUPER_ADMIN' && (
              <>
                <Dropdown
                  value={selectedRegionId}
                  onChange={(e) => setSelectedRegionId(String(e.value ?? ''))}
                  options={[{ label: 'ທັງໝົດ', value: '' }, ...regions.map((r) => ({ label: r.name, value: r.id }))]}
                  placeholder="ພາກ"
                  className="w-full md:w-12rem"
                />
                <Dropdown
                  value={selectedProvinceId}
                  onChange={(e) => setSelectedProvinceId(String(e.value ?? ''))}
                  options={[{ label: 'ທັງໝົດ', value: '' }, ...(provinces ?? []).map((p) => ({ label: p.name, value: p.id }))]}
                  placeholder="ແຂວງ"
                  className="w-full md:w-12rem"
                  disabled={!selectedRegionId}
                />
              </>
            )}
          </div>

          {selectedSurveyId && (
            <div className="card-surface">
              <h3>ຈຳນວນຄຳຕອບ: {responses.length}</h3>
              {responses.length === 0 && <p style={{ color: 'var(--color-muted)' }}>ບໍ່ມີຂໍ້ມູນ</p>}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

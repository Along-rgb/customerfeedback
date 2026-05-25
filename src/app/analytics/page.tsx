'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { AnalyticsSidebar } from '@/components/layout/AnalyticsSidebar';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService } from '@/lib/api/response.service';
import type { Survey, SurveyResponse } from '@/types/v1';
import { Dropdown } from 'primereact/dropdown';

export default function AnalyticsOverviewPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    surveyApiService.list({ limit: 50 })
      .then((res) => setSurveys(res.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedSurveyId) {
      setResponses([]);
      return;
    }
    responseApiService.list({ surveyId: selectedSurveyId, limit: 100 })
      .then((res) => setResponses(res.data))
      .catch(() => setResponses([]));
  }, [selectedSurveyId]);

  return (
    <div className="app-shell">
      <Topbar />
      <div className="flex" style={{ flex: 1 }}>
        <AnalyticsSidebar />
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
      </div>
    </div>
  );
}

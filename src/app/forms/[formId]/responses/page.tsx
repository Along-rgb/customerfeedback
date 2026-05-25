'use client';

import { useEffect, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { responseApiService } from '@/lib/api/response.service';
import { surveyApiService } from '@/lib/api/survey.service';
import type { Survey, SurveyResponse } from '@/types/v1';
import { useParams } from 'next/navigation';

export default function ResponsesPage() {
  const params = useParams<{ formId: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.formId) return;
    Promise.all([
      surveyApiService.getById(params.formId).catch(() => null),
      responseApiService.list({ surveyId: params.formId, limit: 100 }).catch(() => ({ data: [] })),
    ]).then(([s, r]) => {
      setSurvey(s);
      setResponses(r.data);
    }).finally(() => setLoading(false));
  }, [params.formId]);

  if (loading) {
    return (
      <div className="app-shell">
        <Topbar />
        <main className="app-main flex justify-content-center py-5">
          <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main">
        <h1>{survey?.title ?? 'ແບບສຳຫຼວດ'}</h1>
        <p style={{ color: 'var(--color-muted)' }}>ການວິເຄາະຄຳຕອບ</p>

        <div className="grid mb-3">
          <div className="col-12 md:col-4">
            <div className="card-surface">
              <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ຈຳນວນຄຳຕອບ</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>{responses.length}</div>
            </div>
          </div>
          {survey && (
            <div className="col-12 md:col-4">
              <div className="card-surface">
                <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ຈຳນວນຄຳຖາມ</div>
                <div style={{ fontSize: '2rem', fontWeight: 700 }}>
                  {survey.sections.reduce((sum, sec) => sum + sec.questions.length, 0)}
                </div>
              </div>
            </div>
          )}
        </div>

        {responses.length === 0 && (
          <div className="card-surface text-center" style={{ color: 'var(--color-muted)' }}>
            <p>ຍັງບໍ່ມີຄຳຕອບ</p>
          </div>
        )}
      </main>
    </div>
  );
}

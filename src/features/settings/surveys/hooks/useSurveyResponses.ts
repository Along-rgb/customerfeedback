'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { responseApiService } from '@/lib/api/response.service';
import { surveyApiService } from '@/lib/api/survey.service';
import type { Survey, SurveyResponse } from '@/types/v1';

export function useSurveyResponses() {
  const params = useParams<{ formId: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params.formId) return;
    let cancelled = false;

    Promise.all([
      surveyApiService.getById(params.formId).catch(() => null),
      responseApiService.list({ surveyId: params.formId, limit: 100 }).catch(() => ({ data: [] as SurveyResponse[] })),
    ]).then(([s, r]) => {
      if (cancelled) return;
      setSurvey(s);
      setResponses(r.data);
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [params.formId]);

  return {
    survey,
    responses,
    loading,
  };
}

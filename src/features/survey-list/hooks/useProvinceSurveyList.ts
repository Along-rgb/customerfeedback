'use client';

import { useEffect, useState } from 'react';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService } from '@/lib/api/response.service';
import { getAuthUser } from '@/lib/auth';
import type { Survey, SurveyResponse } from '@/types/v1';

export function useProvincess() {
  const user = getAuthUser();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState('');
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Load surveys once on mount
  useEffect(() => {
    let cancelled = false;

    surveyApiService
      .list({ limit: 50 })
      .then((res) => {
        if (!cancelled) setSurveys(res.data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  // Load responses when selected survey changes
  useEffect(() => {
    if (!selectedSurveyId) {
      setResponses([]);
      return;
    }

    let cancelled = false;

    responseApiService
      .list({
        surveyId: selectedSurveyId,
        provinceId: user?.provinceId || undefined,
        limit: 100,
      })
      .then((res) => {
        if (!cancelled) setResponses(res.data);
      })
      .catch(() => {
        if (!cancelled) setResponses([]);
      });

    return () => { cancelled = true; };
  }, [selectedSurveyId, user?.provinceId]);

  return {
    surveys,
    selectedSurveyId,
    setSelectedSurveyId,
    responses,
    loading,
    user,
  };
}

'use client';

import { useEffect, useState } from 'react';
import { surveyApiService } from '@/lib/api/survey.service';
import { responseApiService } from '@/lib/api/response.service';
import type { Survey, SurveyResponse } from '@/types/v1';

export function useAnalytics() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>('');
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingResponses, setFetchingResponses] = useState(false);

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
    setFetchingResponses(true);

    responseApiService
      .list({ surveyId: selectedSurveyId, limit: 100 })
      .then((res) => {
        if (!cancelled) setResponses(res.data);
      })
      .catch(() => {
        if (!cancelled) setResponses([]);
      })
      .finally(() => {
        if (!cancelled) setFetchingResponses(false);
      });

    return () => { cancelled = true; };
  }, [selectedSurveyId]);

  return {
    surveys,
    selectedSurveyId,
    setSelectedSurveyId,
    responses,
    loading,
    fetchingResponses,
  };
}

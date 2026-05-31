'use client';

import { useEffect, useState, useCallback } from 'react';
import { surveyApiService } from '@/lib/api/survey.service';
import type { Survey } from '@/types/v1';

type SurveyListItem = Survey & {
  _count?: {
    sections?: number;
    responses?: number;
  };
};

export function useSurveysList() {
  const [surveys, setSurveys] = useState<SurveyListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchSurveys = useCallback(() => {
    setLoading(true);
    const page = Math.floor(first / rows) + 1;
    surveyApiService
      .list({ page, limit: rows })
      .then((res) => {
        setSurveys(res.data);
        setTotalRecords(res.meta.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [first, rows]);

  useEffect(() => {
    fetchSurveys();
  }, [fetchSurveys]);

  const onPageChange = useCallback((e: { first: number; rows: number }) => {
    setFirst(e.first);
    setRows(e.rows);
  }, []);

  const filteredSurveys = surveys.filter((s) => {
    if (!searchTerm.trim()) return true;
    const plainTitle = s.title.replace(/<[^>]*>/g, '').toLowerCase();
    return plainTitle.includes(searchTerm.trim().toLowerCase());
  });

  return {
    surveys,
    loading,
    first,
    rows,
    totalRecords,
    searchTerm,
    setSearchTerm,
    onPageChange,
    filteredSurveys,
  };
}

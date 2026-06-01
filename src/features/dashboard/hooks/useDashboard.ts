'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { getAuthToken, getAuthUser } from '@/lib/auth';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import { geographyApiService } from '@/lib/api/geography.service';
import { useDashboardStore } from '@/features/dashboard/store/dashboardStore';
import {
  kpiResponseSchema,
  geographicHeatmapResponseSchema,
  satisfactionTrendResponseSchema,
  sectionScoresResponseSchema,
} from '@/features/dashboard/validation/dashboardSchemas';
import type {
  KpiResponse,
  GeographicHeatmapResponse,
  SatisfactionTrendResponse,
  SectionScoresResponse,
  FilterOptionItem,
} from '@/features/dashboard/types';
import type { Province } from '@/types/v1';

interface LoadingState {
  kpi: boolean;
  heatmap: boolean;
  trend: boolean;
  sections: boolean;
}

export function useDashboard() {
  const router = useRouter();

  const filters = useDashboardStore((s) => s.filters);
  const setFilters = useDashboardStore((s) => s.setFilters);
  const heatmapLevel = useDashboardStore((s) => s.heatmapLevel);
  const setHeatmapLevel = useDashboardStore((s) => s.setHeatmapLevel);
  const trendGroupBy = useDashboardStore((s) => s.trendGroupBy);
  const setTrendGroupBy = useDashboardStore((s) => s.setTrendGroupBy);
  const compareProvinceId = useDashboardStore((s) => s.compareProvinceId);
  const setCompareProvinceId = useDashboardStore((s) => s.setCompareProvinceId);
  const resetFilters = useDashboardStore((s) => s.resetFilters);

  const [kpi, setKpi] = useState<KpiResponse | null>(null);
  const [heatmap, setHeatmap] = useState<GeographicHeatmapResponse | null>(null);
  const [trend, setTrend] = useState<SatisfactionTrendResponse | null>(null);
  const [sectionScores, setSectionScores] = useState<SectionScoresResponse | null>(null);
  const [provinceOptions, setProvinceOptions] = useState<FilterOptionItem[]>([]);
  const [loading, setLoading] = useState<LoadingState>({
    kpi: false,
    heatmap: false,
    trend: false,
    sections: false,
  });

  const isAuthError = useCallback((err: unknown) => {
    return (err as { status?: number })?.status === 401;
  }, []);

  const handleAuthError = useCallback(() => {
    router.replace('/login');
  }, [router]);

  const isAnyLoading = useMemo(
    () => loading.kpi || loading.heatmap || loading.trend || loading.sections,
    [loading]
  );

  // Heatmap levels available per RBAC role (System_Logic 3.8).
  const heatmapLevels = useMemo<Array<'region' | 'province' | 'district'>>(() => {
    const role = getAuthUser()?.role;
    if (role === 'PROVINCE_ADMIN') return ['district'];
    if (role === 'REGION_ADMIN') return ['province', 'district'];
    return ['region', 'province', 'district'];
  }, []);

  // Clamp the active level to the allowed set for the current role.
  useEffect(() => {
    if (!heatmapLevels.includes(heatmapLevel)) {
      setHeatmapLevel(heatmapLevels[0]);
    }
  }, [heatmapLevels, heatmapLevel, setHeatmapLevel]);

  // Province comparison in section scores is SUPER_ADMIN-only (System_Logic 3.10).
  const canCompareProvinces = useMemo(() => getAuthUser()?.role === 'SUPER_ADMIN', []);

  // Load provinces once on mount
  useEffect(() => {
    if (!getAuthToken()) return;

    let cancelled = false;

    geographyApiService
      .listProvinces({ limit: 100 })
      .then((raw) => {
        if (cancelled) return;
        const provinces = Array.isArray(raw)
          ? (raw as Province[])
          : (raw as unknown as { data?: Province[] })?.data ?? [];
        setProvinceOptions(provinces.map((p) => ({ id: p.id, name: p.name })));
      })
      .catch(() => {
        if (!cancelled) setProvinceOptions([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    if (!getAuthToken()) {
      handleAuthError();
      return;
    }

    let cancelled = false;

    setLoading({ kpi: true, heatmap: true, trend: true, sections: true });

    const fetchAll = async () => {
      const { surveyId, startDate, endDate } = filters;

      // Parallel fetch for independent resources
      const [kpiRes, heatmapRes, trendRes] = await Promise.allSettled([
        dashboardApiService.getKpi(surveyId || undefined, false),
        dashboardApiService.getGeographicHeatmap(
          surveyId || undefined,
          heatmapLevel,
          startDate,
          endDate
        ),
        dashboardApiService.getTrend(
          surveyId || undefined,
          trendGroupBy,
          startDate,
          endDate
        ),
      ]);

      if (cancelled) return;

      // KPI
      if (kpiRes.status === 'fulfilled') {
        const parsed = kpiResponseSchema.safeParse(kpiRes.value);
        if (parsed.success) {
          setKpi(parsed.data);
        } else {
          setKpi(null);
        }
      } else {
        setKpi(null);
        if (isAuthError(kpiRes.reason)) {
          setLoading({ kpi: false, heatmap: false, trend: false, sections: false });
          handleAuthError();
          return;
        }
      }

      if (cancelled) return;

      // Heatmap
      if (heatmapRes.status === 'fulfilled') {
        const parsed = geographicHeatmapResponseSchema.safeParse(heatmapRes.value);
        if (parsed.success) {
          setHeatmap(parsed.data);
        } else {
          setHeatmap(null);
        }
      } else {
        setHeatmap(null);
        if (isAuthError(heatmapRes.reason)) {
          setLoading({ kpi: false, heatmap: false, trend: false, sections: false });
          handleAuthError();
          return;
        }
      }

      if (cancelled) return;

      // Trend
      if (trendRes.status === 'fulfilled') {
        const parsed = satisfactionTrendResponseSchema.safeParse(trendRes.value);
        if (parsed.success) {
          setTrend(parsed.data);
        } else {
          setTrend(null);
        }
      } else {
        setTrend(null);
        if (isAuthError(trendRes.reason)) {
          setLoading({ kpi: false, heatmap: false, trend: false, sections: false });
          handleAuthError();
          return;
        }
      }

      if (cancelled) return;

      // Section scores (depends on surveyId)
      try {
        if (surveyId) {
          const sectionData = await dashboardApiService.getSectionScores(
            surveyId,
            startDate,
            endDate,
            compareProvinceId
          );
          if (cancelled) return;
          const parsed = sectionScoresResponseSchema.safeParse(sectionData);
          if (parsed.success) {
            setSectionScores(parsed.data);
          } else {
            setSectionScores(null);
          }
        } else {
          setSectionScores(null);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        setSectionScores(null);
        if (isAuthError(err)) {
          setLoading({ kpi: false, heatmap: false, trend: false, sections: false });
          handleAuthError();
          return;
        }
      }

      if (cancelled) return;

      setLoading({ kpi: false, heatmap: false, trend: false, sections: false });
    };

    fetchAll();

    return () => {
      cancelled = true;
    };
  }, [
    filters,
    heatmapLevel,
    trendGroupBy,
    compareProvinceId,
    handleAuthError,
    isAuthError,
  ]);

  return {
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
    resetFilters,
    loading,
    isAnyLoading,
  };
}

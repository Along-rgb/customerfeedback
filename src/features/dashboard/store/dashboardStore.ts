'use client';

import { create } from 'zustand';
import type { DashboardFilters } from '@/features/dashboard/types';

interface DashboardState {
  filters: DashboardFilters;
  heatmapLevel: 'region' | 'province' | 'district';
  trendGroupBy: 'day' | 'week' | 'month';
  compareProvinceId: string | null;
  setFilters: (filters: DashboardFilters) => void;
  patchFilters: (partial: Partial<DashboardFilters>) => void;
  setHeatmapLevel: (level: 'region' | 'province' | 'district') => void;
  setTrendGroupBy: (groupBy: 'day' | 'week' | 'month') => void;
  setCompareProvinceId: (id: string | null) => void;
  resetFilters: () => void;
}

const INITIAL_FILTERS: DashboardFilters = {
  surveyId: '',
  startDate: null,
  endDate: null,
  regionId: '',
  provinceId: '',
  districtId: '',
  villageId: '',
};

export const useDashboardStore = create<DashboardState>((set) => ({
  filters: INITIAL_FILTERS,
  heatmapLevel: 'province',
  trendGroupBy: 'month',
  compareProvinceId: null,

  setFilters: (filters) => set({ filters }),
  patchFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),

  setHeatmapLevel: (heatmapLevel) => set({ heatmapLevel }),
  setTrendGroupBy: (trendGroupBy) => set({ trendGroupBy }),
  setCompareProvinceId: (compareProvinceId) => set({ compareProvinceId }),

  resetFilters: () => set({ filters: INITIAL_FILTERS }),
}));

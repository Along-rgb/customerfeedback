'use client';

import { create } from 'zustand';
import type { ReportFilters, ReportTab } from '@/features/reports/types';

interface ReportsState {
  activeTab: ReportTab;
  filters: ReportFilters;
  geoLevel: 'region' | 'province' | 'district' | 'village';
  selectedSectionId: string;
  setActiveTab: (tab: ReportTab) => void;
  setFilters: (filters: ReportFilters) => void;
  patchFilters: (partial: Partial<ReportFilters>) => void;
  setGeoLevel: (level: 'region' | 'province' | 'district' | 'village') => void;
  setSelectedSectionId: (id: string) => void;
  resetFilters: () => void;
}

const INITIAL_FILTERS: ReportFilters = {
  surveyId: '',
  startDate: null,
  endDate: null,
  regionId: '',
  provinceId: '',
  districtId: '',
  villageId: '',
};

export const useReportsStore = create<ReportsState>((set) => ({
  activeTab: 'overall',
  filters: INITIAL_FILTERS,
  geoLevel: 'province',
  selectedSectionId: '',

  setActiveTab: (activeTab) => set({ activeTab }),
  setFilters: (filters) =>
    set((state) => ({
      filters,
      selectedSectionId:
        filters.surveyId !== state.filters.surveyId ? '' : state.selectedSectionId,
    })),
  patchFilters: (partial) =>
    set((state) => ({
      filters: { ...state.filters, ...partial },
      selectedSectionId:
        partial.surveyId !== undefined && partial.surveyId !== state.filters.surveyId
          ? ''
          : state.selectedSectionId,
    })),
  setGeoLevel: (geoLevel) => set({ geoLevel }),
  setSelectedSectionId: (selectedSectionId) => set({ selectedSectionId }),

  resetFilters: () => set({ filters: INITIAL_FILTERS }),
}));

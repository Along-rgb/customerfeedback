'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { getAuthUser } from '@/lib/auth';
import { reportsApiService } from '@/features/reports/services/reports.service';
import { responseApiService } from '@/lib/api/response.service';
import { customerTypeApiService } from '@/features/settings/customer-types/services/customer-type.service';
import { geographyApiService } from '@/lib/api/geography.service';
import { useReportsStore } from '@/features/reports/store/reportsStore';
import {
  overallSummaryResponseSchema,
  geographicBreakdownResponseSchema,
  customerTypeAnalysisResponseSchema,
  questionDetailResponseSchema,
  sectionGraphResponseSchema,
} from '@/features/reports/validation/reportsSchemas';
import type {
  OverallSummaryResponse,
  GeographicBreakdownResponse,
  CustomerTypeAnalysisResponse,
  QuestionDetailResponse,
  SectionGraphResponse,
  ReportFilters,
} from '@/features/reports/types';
import type { SurveyResponse, CustomerType, Province } from '@/types/v1';

interface LoadingState {
  overall: boolean;
  geo: boolean;
  customer: boolean;
  question: boolean;
  sectionGraph: boolean;
  export: boolean;
  responseList: boolean;
}

type ToastState = {
  message: string;
  type: 'success' | 'error';
} | null;

export function useReports() {
  const activeTab = useReportsStore((s) => s.activeTab);
  const setActiveTab = useReportsStore((s) => s.setActiveTab);
  const filters = useReportsStore((s) => s.filters);
  const setFilters = useReportsStore((s) => s.setFilters);
  const patchFilters = useReportsStore((s) => s.patchFilters);
  const geoLevel = useReportsStore((s) => s.geoLevel);
  const setGeoLevel = useReportsStore((s) => s.setGeoLevel);
  const selectedSectionId = useReportsStore((s) => s.selectedSectionId);
  const setSelectedSectionId = useReportsStore((s) => s.setSelectedSectionId);
  const resetFilters = useReportsStore((s) => s.resetFilters);

  // Geographic aggregation level clamped by RBAC (System_Logic 3.4).
  const geoLevels = useMemo<Array<'region' | 'province' | 'district' | 'village'>>(() => {
    const role = getAuthUser()?.role;
    if (role === 'PROVINCE_ADMIN') return ['district', 'village'];
    if (role === 'REGION_ADMIN') return ['province', 'district', 'village'];
    return ['region', 'province', 'district', 'village'];
  }, []);

  useEffect(() => {
    if (!geoLevels.includes(geoLevel)) {
      setGeoLevel(geoLevels[0]);
    }
  }, [geoLevels, geoLevel, setGeoLevel]);

  const [overallData, setOverallData] = useState<OverallSummaryResponse | null>(null);
  const [geoData, setGeoData] = useState<GeographicBreakdownResponse | null>(null);
  const [customerData, setCustomerData] = useState<CustomerTypeAnalysisResponse | null>(null);
  const [questionData, setQuestionData] = useState<QuestionDetailResponse | null>(null);
  const [sectionGraphData, setSectionGraphData] = useState<SectionGraphResponse | null>(null);
  const [responseListData, setResponseListData] = useState<SurveyResponse[]>([]);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState<LoadingState>({
    overall: false,
    geo: false,
    customer: false,
    question: false,
    sectionGraph: false,
    export: false,
    responseList: false,
  });
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Overall — loaded regardless of active tab so the section list
  // (overallData.bySection) is always available for the section-graph tab.
  useEffect(() => {
    let cancelled = false;
    setLoading((prev) => ({ ...prev, overall: true }));

    reportsApiService
      .getOverallSummary(filters)
      .then((data) => {
        if (cancelled) return;
        const parsed = overallSummaryResponseSchema.safeParse(data);
        setOverallData(parsed.success ? parsed.data : null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setOverallData(null);
        const msg = err instanceof Error ? err.message : 'ໂຫຼດລາຍງານລົ້ມເຫຼວ';
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, overall: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, filters, showToast]);

  // Geographic
  useEffect(() => {
    if (activeTab !== 'geographic') return;

    let cancelled = false;
    setLoading((prev) => ({ ...prev, geo: true }));

    reportsApiService
      .getGeographicBreakdown(geoLevel, filters)
      .then((data) => {
        if (cancelled) return;
        const parsed = geographicBreakdownResponseSchema.safeParse(data);
        setGeoData(parsed.success ? parsed.data : null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setGeoData(null);
        const msg = err instanceof Error ? err.message : 'ໂຫຼດລາຍງານລົ້ມເຫຼວ';
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, geo: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, geoLevel, filters, showToast]);

  // Customer type
  useEffect(() => {
    if (activeTab !== 'customer-type') return;

    let cancelled = false;
    setLoading((prev) => ({ ...prev, customer: true }));

    reportsApiService
      .getCustomerTypeAnalysis(filters)
      .then((data) => {
        if (cancelled) return;
        const parsed = customerTypeAnalysisResponseSchema.safeParse(data);
        setCustomerData(parsed.success ? parsed.data : null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCustomerData(null);
        const msg = err instanceof Error ? err.message : 'ໂຫຼດລາຍງານລົ້ມເຫຼວ';
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, customer: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, filters, showToast]);

  // Question detail
  useEffect(() => {
    if (activeTab !== 'question-detail') return;
    if (!filters.surveyId) {
      setQuestionData(null);
      return;
    }

    let cancelled = false;
    setLoading((prev) => ({ ...prev, question: true }));

    reportsApiService
      .getQuestionDetail(filters.surveyId, filters)
      .then((data) => {
        if (cancelled) return;
        const parsed = questionDetailResponseSchema.safeParse(data);
        setQuestionData(parsed.success ? parsed.data : null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setQuestionData(null);
        const msg = err instanceof Error ? err.message : 'ໂຫຼດລາຍລະອຽດລົ້ມເຫຼວ';
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, question: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, filters, showToast]);

  // Section graph
  useEffect(() => {
    if (activeTab !== 'section-graph') return;
    if (!filters.surveyId) {
      setSectionGraphData(null);
      return;
    }

    let cancelled = false;
    setLoading((prev) => ({ ...prev, sectionGraph: true }));

    const sectionId = selectedSectionId || overallData?.bySection?.[0]?.sectionId || '';
    if (!sectionId) {
      setSectionGraphData(null);
      setLoading((prev) => ({ ...prev, sectionGraph: false }));
      return;
    }

    reportsApiService
      .getSectionGraph(filters.surveyId, sectionId, filters)
      .then((data) => {
        if (cancelled) return;
        const parsed = sectionGraphResponseSchema.safeParse(data);
        setSectionGraphData(parsed.success ? parsed.data : null);
      })
      .catch(() => {
        if (!cancelled) setSectionGraphData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, sectionGraph: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, filters, selectedSectionId, overallData, showToast]);

  // Response list (shown below geographic report)
  useEffect(() => {
    if (activeTab !== 'geographic') return;

    let cancelled = false;
    setLoading((prev) => ({ ...prev, responseList: true }));

    Promise.all([
      responseApiService.list({
        surveyId: filters.surveyId || undefined,
        provinceId: filters.provinceId || undefined,
        customerType: undefined,
        limit: 100,
      }),
      customerTypeApiService.list().catch(() => [] as CustomerType[]),
      geographyApiService.listProvinces({ limit: 100 }).catch(() => [] as Province[]),
    ])
      .then(([respRes, ctRaw, pRaw]) => {
        if (cancelled) return;
        setResponseListData(respRes.data ?? []);

        const ctList = Array.isArray(ctRaw)
          ? (ctRaw as CustomerType[])
          : (ctRaw as unknown as { data?: CustomerType[] })?.data ?? [];
        setCustomerTypes(ctList);

        const provList = Array.isArray(pRaw)
          ? (pRaw as Province[])
          : (pRaw as unknown as { data?: Province[] })?.data ?? [];
        setProvinces(provList);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setResponseListData([]);
        const msg = err instanceof Error ? err.message : 'ໂຫຼດລາຍການຄຳຕອບລົ້ມເຫຼວ';
        showToast(msg, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoading((prev) => ({ ...prev, responseList: false }));
      });

    return () => { cancelled = true; };
  }, [activeTab, filters.surveyId, filters.provinceId, showToast]);

  const handleExportOpen = useCallback(() => {
    setExportModalOpen(true);
  }, []);

  const handleExportConfirm = useCallback(
    async (modalFilters: { surveyId: string; provinceId: string; districtId: string; startDate: string | null; endDate: string | null }) => {
      setLoading((prev) => ({ ...prev, export: true }));
      setExportModalOpen(false);
      try {
        await reportsApiService.exportExcel({
          surveyId: modalFilters.surveyId,
          provinceId: modalFilters.provinceId,
          districtId: modalFilters.districtId,
          startDate: modalFilters.startDate,
          endDate: modalFilters.endDate,
        });
        showToast('ດາວໂຫຼດ Excel ສຳເລັດແລ້ວ', 'success');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'ດາວໂຫຼດລົ້ມເຫຼວ';
        showToast(msg, 'error');
      } finally {
        setLoading((prev) => ({ ...prev, export: false }));
      }
    },
    [showToast]
  );

  const handleFilterChange = useCallback(
    (patch: Partial<ReportFilters>) => {
      patchFilters(patch);
    },
    [patchFilters]
  );

  return {
    activeTab,
    setActiveTab,
    filters,
    setFilters,
    geoLevel,
    setGeoLevel,
    selectedSectionId,
    setSelectedSectionId,
    resetFilters,
    overallData,
    geoData,
    customerData,
    questionData,
    sectionGraphData,
    responseListData,
    customerTypes,
    provinces,
    loading,
    exportModalOpen,
    setExportModalOpen,
    handleExportOpen,
    handleExportConfirm,
    toast,
    handleFilterChange,
  };
}

'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import type { DashboardFilters, FilterOptionsResponse, FilterOptionItem, UserScope } from '@/features/dashboard/types';

interface FilterPanelProps {
  filters: DashboardFilters;
  onChange: (filters: DashboardFilters) => void;
  loading?: boolean;
}

interface SelectOption {
  label: string;
  value: string;
}

function decodeHtmlEntities(input: string): string {
  const textarea = document.createElement('textarea');
  textarea.innerHTML = input;
  return textarea.value;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({ filters, onChange, loading }) => {
  const [options, setOptions] = useState<FilterOptionsResponse | null>(null);
  const [fetching, setFetching] = useState(false);

  const userScope: UserScope | null = options?.userScope ?? null;
  const isRegionAdmin = userScope?.role === 'REGION_ADMIN';
  const isProvinceAdmin = userScope?.role === 'PROVINCE_ADMIN';
  const regionLocked = isRegionAdmin || isProvinceAdmin;
  const provinceLocked = isProvinceAdmin;

  const parseDate = (s: string): Date => {
    const [dd, mm, yyyy] = s.split('-').map(Number);
    return new Date(yyyy, mm - 1, dd);
  };

  const [rangeValue, setRangeValue] = useState<Date[] | null>(
    filters.startDate && filters.endDate
      ? [parseDate(filters.startDate), parseDate(filters.endDate)]
      : null,
  );

  const loadOptions = useCallback(async (provinceId?: string, districtId?: string) => {
    setFetching(true);
    try {
      const data = await dashboardApiService.getFilterOptions(provinceId, districtId);
      setOptions(data);
    } catch {
      // silently fail; dropdowns stay empty
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (filters.provinceId) {
      loadOptions(filters.provinceId, filters.districtId || undefined);
    } else {
      loadOptions(undefined, undefined);
    }
  }, [filters.provinceId, filters.districtId, loadOptions]);

  const toOptions = (items: FilterOptionItem[] | undefined, withAll = true): SelectOption[] => {
    const mapped = (items ?? []).map((i) => ({ label: i.name, value: i.id }));
    return withAll ? [{ label: 'ທັງໝົດ', value: '' }, ...mapped] : mapped;
  };

  const update = (patch: Partial<DashboardFilters>) => {
    onChange({ ...filters, ...patch });
  };

  // Auto-lock geographic filters to the user's RBAC scope.
  useEffect(() => {
    if (!userScope) return;
    if (isRegionAdmin && userScope.regionId && !filters.regionId) {
      update({ regionId: userScope.regionId, provinceId: '', districtId: '', villageId: '' });
    }
    if (isProvinceAdmin && userScope.provinceId && !filters.provinceId) {
      update({
        regionId: userScope.regionId ?? '',
        provinceId: userScope.provinceId,
        districtId: '',
        villageId: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userScope]);

  const handleProvinceChange = (value: string) => {
    update({ provinceId: value, districtId: '', villageId: '' });
  };

  const handleDistrictChange = (value: string) => {
    update({ districtId: value, villageId: '' });
  };

  const handleReset = () => {
    setRangeValue(null);
    onChange({
      surveyId: '',
      startDate: null,
      endDate: null,
      // Preserve locked scope so admins cannot clear past their jurisdiction.
      regionId: regionLocked ? (userScope?.regionId ?? '') : '',
      provinceId: provinceLocked ? (userScope?.provinceId ?? '') : '',
      districtId: '',
      villageId: '',
    });
  };

  useEffect(() => {
    if (!filters.startDate && !filters.endDate) {
      setRangeValue(null);
    } else if (filters.startDate && filters.endDate) {
      setRangeValue([parseDate(filters.startDate), parseDate(filters.endDate)]);
    }
  }, [filters.startDate, filters.endDate]);

  return (
    <div className="card-surface">
      <div className="filter-grid">
        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ແບບສຳຫຼວດ</label>
          <Dropdown
            value={filters.surveyId}
            options={[
              { label: 'ທັງໝົດ', value: '' },
              ...(options?.surveys ?? []).map((s) => ({ label: decodeHtmlEntities(s.title), value: s.id })),
            ]}
            onChange={(e) => update({ surveyId: String(e.value ?? '') })}
            placeholder="ເລືອກແບບສຳຫຼວດ"
            loading={fetching || loading}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ຊ່ວງເວລາ</label>
          <Calendar
            value={rangeValue}
            onChange={(e) => {
              const val = e.value as Date[] | null;
              setRangeValue(val);
              const fmt = (d: Date) =>
                `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
              if (val && val.length === 2 && val[0] && val[1]) {
                update({
                  startDate: fmt(val[0]),
                  endDate: fmt(val[1]),
                });
              } else if (!val) {
                update({ startDate: null, endDate: null });
              }
            }}
            selectionMode="range"
            readOnlyInput
            placeholder="ວັນທີ/ເດືອນ/ປີ"
            dateFormat="dd/mm/yy"
            showIcon
            className="w-full"
            inputStyle={{ fontSize: '0.85rem' }}
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ພາກ</label>
          <Dropdown
            value={filters.regionId}
            options={toOptions(options?.regions)}
            onChange={(e) => update({ regionId: String(e.value ?? ''), provinceId: '', districtId: '', villageId: '' })}
            placeholder="ເລືອກພາກ"
            loading={fetching || loading}
            disabled={regionLocked}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ແຂວງ</label>
          <Dropdown
            value={filters.provinceId}
            options={toOptions(options?.provinces)}
            onChange={(e) => handleProvinceChange(String(e.value ?? ''))}
            placeholder="ເລືອກແຂວງ"
            loading={fetching || loading}
            disabled={provinceLocked}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເມືອງ</label>
          <Dropdown
            value={filters.districtId}
            options={toOptions(options?.districts)}
            onChange={(e) => handleDistrictChange(String(e.value ?? ''))}
            placeholder="ເລືອກເມືອງ"
            loading={fetching || loading}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ບ້ານ</label>
          <Dropdown
            value={filters.villageId}
            options={toOptions(options?.villages)}
            onChange={(e) => update({ villageId: String(e.value ?? '') })}
            placeholder="ເລືອກບ້ານ"
            loading={fetching || loading}
            className="w-full"
          />
        </div>
      </div>

      <div className="filter-actions">
        <Button
          type="button"
          icon="pi pi-refresh"
          label="ລ້າງຟອມ"
          className="p-button-secondary"
          onClick={handleReset}
          style={{ height: 42, whiteSpace: 'nowrap' }}
        />
      </div>
    </div>
  );
};

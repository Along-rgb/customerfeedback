'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import type { FilterOptionsResponse } from '@/features/dashboard/types';
import type { ReportFilters } from '@/features/reports/types';

interface Props {
  filters: ReportFilters;
  onChange: (filters: ReportFilters) => void;
  onExport?: () => void;
  exportLoading?: boolean;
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

export const ReportFilterPanel: React.FC<Props> = ({ filters, onChange, onExport, exportLoading }) => {
  const [options, setOptions] = useState<FilterOptionsResponse | null>(null);
  const [fetching, setFetching] = useState(false);

  const parseDate = (s: string): Date => {
    const [yyyy, mm, dd] = s.split('-').map(Number);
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
      // silently fail
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const toOptions = (items: Array<{ id: string; name: string }> | undefined, withAll = true): SelectOption[] => {
    const mapped = (items ?? []).map((i) => ({ label: i.name, value: i.id }));
    return withAll ? [{ label: 'ທັງໝົດ', value: '' }, ...mapped] : mapped;
  };

  const update = (patch: Partial<ReportFilters>) => {
    onChange({ ...filters, ...patch });
  };

  const handleReset = () => {
    setRangeValue(null);
    onChange({
      surveyId: '',
      startDate: null,
      endDate: null,
      regionId: '',
      provinceId: '',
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
            options={(options?.surveys ?? []).map((s) => ({ label: decodeHtmlEntities(s.title), value: s.id }))}
            onChange={(e) => update({ surveyId: String(e.value ?? '') })}
            placeholder="ເລືອກແບບສຳຫຼວດ"
            loading={fetching}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1" style={{ gridColumn: 'span 2', maxWidth: 320 }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ຊ່ວງເວລາ</label>
          <div style={{ position: 'relative' }}>
            <Calendar
              value={rangeValue}
              onChange={(e) => {
                const val = e.value as Date[] | null;
                setRangeValue(val);
                const fmt = (d: Date) => d.toISOString().split('T')[0];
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
              inputStyle={{ fontSize: '0.95rem', textAlign: 'left', paddingRight: 32 }}
            />
            {rangeValue && (
              <button
                type="button"
                onClick={() => {
                  setRangeValue(null);
                  update({ startDate: null, endDate: null });
                }}
                style={{
                  position: 'absolute',
                  right: 52,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: '#9ca3af',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  lineHeight: 1,
                  padding: '0 2px',
                }}
                aria-label="Clear date range"
              >
                ×
              </button>
            )}
          </div>
        </div>

      </div>

      <div className="filter-actions" style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button
          type="button"
          icon="pi pi-refresh"
          label="ລ້າງຟອມ"
          className="p-button-secondary"
          onClick={handleReset}
          style={{ height: 42, whiteSpace: 'nowrap' }}
        />
        {onExport && (
          <Button
            type="button"
            icon={exportLoading ? 'pi pi-spin pi-spinner' : 'pi pi-file-excel'}
            label="ດາວໂຫຼດ Excel"
            className="p-button-success"
            onClick={onExport}
            disabled={exportLoading}
            style={{ height: 42, whiteSpace: 'nowrap', background: '#059669', borderColor: '#059669' }}
          />
        )}
      </div>
    </div>
  );
};

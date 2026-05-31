'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import type { FilterOptionsResponse } from '@/features/dashboard/types';

interface ExportModalProps {
  visible: boolean;
  onHide: () => void;
  onConfirm: (filters: ExportFilters) => void;
  loading?: boolean;
}

export interface ExportFilters {
  surveyId: string;
  provinceId: string;
  districtId: string;
  startDate: string | null;
  endDate: string | null;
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

export const ExportModal: React.FC<ExportModalProps> = ({ visible, onHide, onConfirm, loading }) => {
  const [surveyId, setSurveyId] = useState('');
  const [provinceId, setProvinceId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [dateRange, setDateRange] = useState<Date[] | null>(null);
  const [options, setOptions] = useState<FilterOptionsResponse | null>(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOptions = useCallback(async (provinceId?: string, districtId?: string) => {
    setFetching(true);
    setError(null);
    try {
      const data = await dashboardApiService.getFilterOptions(provinceId, districtId);
      setOptions(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('401') || msg.includes('Unauthorized')) {
        setError('ເຊດຊັນຫມົດອາຍຸ ກະລຸນາເຂົ້າສູ່ລະບບໃໝ່');
      } else {
        setError('ໂຫຼດຂໍ້ມູນບໍ່ສຳເລັດ ກະລຸນາລອງໃໝ່');
      }
      console.error('[ExportModal] loadOptions failed:', err);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      loadOptions();
    }
  }, [visible, loadOptions]);

  useEffect(() => {
    if (provinceId) {
      loadOptions(provinceId);
    }
  }, [provinceId, loadOptions]);

  useEffect(() => {
    if (districtId) {
      loadOptions(provinceId, districtId);
    }
  }, [districtId, provinceId, loadOptions]);

  const toOptions = (items: Array<{ id: string; name: string }> | undefined): SelectOption[] => {
    return (items ?? []).map((i) => ({ label: i.name, value: i.id }));
  };

  const fmtDate = (d: Date) => d.toISOString().split('T')[0];

  const handleReset = () => {
    setSurveyId('');
    setProvinceId('');
    setDistrictId('');
    setDateRange(null);
    setError(null);
  };

  const handleClose = () => {
    handleReset();
    onHide();
  };

  const handleConfirm = () => {
    onConfirm({
      surveyId,
      provinceId,
      districtId,
      startDate: dateRange && dateRange[0] ? fmtDate(dateRange[0]) : null,
      endDate: dateRange && dateRange[1] ? fmtDate(dateRange[1]) : null,
    });
    handleReset();
  };

  const canConfirm = Boolean(surveyId);

  const dialogFooter = (
    <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingTop: 8 }}>
      <Button
        type="button"
        label="ຍົກເລີກ"
        className="p-button-secondary"
        onClick={handleClose}
        disabled={loading}
        style={{ height: 40 }}
      />
      <Button
        type="button"
        icon={loading ? 'pi pi-spin pi-spinner' : 'pi pi-check'}
        label="ດາວໂຫຼດ"
        className="p-button-success"
        onClick={handleConfirm}
        disabled={loading || !canConfirm}
        style={{ height: 40, background: '#059669', borderColor: '#059669' }}
      />
    </div>
  );

  return (
    <Dialog
      header="ດາວໂຫຼດ Excel"
      visible={visible}
      style={{ width: 520 }}
      onHide={handleClose}
      footer={dialogFooter}
      draggable={false}
      resizable={false}
      dismissableMask
    >
      <div className="space-y-4">
        {error && (
          <div style={{
            padding: '10px 14px',
            borderRadius: 8,
            background: '#fee2e2',
            color: '#991b1b',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="pi pi-exclamation-circle" />
              {error}
            </div>
            <button
              type="button"
              onClick={() => loadOptions()}
              style={{
                background: 'transparent',
                border: '1px solid #991b1b',
                color: '#991b1b',
                borderRadius: 6,
                padding: '4px 10px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              ລອງໃໝ່
            </button>
          </div>
        )}

        <div style={{ marginBottom: 8 }}>
          <div className="space-y-3" style={{ animation: 'fadeIn 0.2s ease' }}>
            {/* Survey Dropdown */}
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>
                ເລືອກແບບຟອມ <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <Dropdown
                value={surveyId}
                options={[
                  { label: 'ເລືອກແບບຟອມ', value: '' },
                  ...(options?.surveys ?? []).map((s) => ({
                    label: decodeHtmlEntities(s.title),
                    value: s.id,
                  })),
                ]}
                onChange={(e) => setSurveyId(String(e.value ?? ''))}
                placeholder="ເລືອກແບບຟອມ"
                loading={fetching}
                className="w-full"
              />
            </div>

            {/* Province Dropdown */}
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>
                ເລືອກແຂວງ <span style={{ color: '#9ca3af', fontWeight: 400 }}>(ວ່າງໄດ້)</span>
              </label>
              <Dropdown
                value={provinceId}
                options={[
                  { label: 'ທັງໝົດ', value: '' },
                  ...toOptions(options?.provinces),
                ]}
                onChange={(e) => {
                  setProvinceId(String(e.value ?? ''));
                  setDistrictId('');
                }}
                placeholder="ເລືອກແຂວງ"
                loading={fetching}
                className="w-full"
              />
            </div>

            {/* District Dropdown */}
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>
                ເລືອກເມືອງ <span style={{ color: '#9ca3af', fontWeight: 400 }}>(ວ່າງໄດ້)</span>
              </label>
              <Dropdown
                value={districtId}
                options={[
                  { label: 'ທັງໝົດ', value: '' },
                  ...toOptions(options?.districts),
                ]}
                onChange={(e) => setDistrictId(String(e.value ?? ''))}
                placeholder="ເລືອກເມືອງ"
                loading={fetching}
                disabled={!provinceId}
                className="w-full"
              />
            </div>

            {/* Date Range */}
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>
                ຊ່ວງເວລາ <span style={{ color: '#9ca3af', fontWeight: 400 }}>(ວ່າງໄດ້)</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Calendar
                  value={dateRange}
                  onChange={(e) => {
                    const val = e.value as Date[] | null;
                    setDateRange(val);
                  }}
                  selectionMode="range"
                  readOnlyInput
                  placeholder="ວັນທີ/ເດືອນ/ປີ"
                  dateFormat="dd/mm/yy"
                  showIcon
                  className="w-full"
                  inputStyle={{ fontSize: '0.95rem', textAlign: 'left', paddingRight: 32 }}
                />
                {dateRange && (
                  <button
                    type="button"
                    onClick={() => setDateRange(null)}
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
        </div>
      </div>
    </Dialog>
  );
};

'use client';

import React, { useEffect, useState } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import type { FilterOptionsResponse, UserScope } from '@/features/dashboard/types';
import type { GeographicBreakdownResponse, ReportFilters } from '@/features/reports/types';
import { ZeroState } from '@/features/dashboard/components/ZeroState';

interface Props {
  data: GeographicBreakdownResponse | null;
  filters: ReportFilters;
  onFilterChange: (patch: Partial<ReportFilters>) => void;
  loading?: boolean;
}

interface SelectOption {
  label: string;
  value: string;
}

function isValidUuid(id: string | null | undefined): id is string {
  if (!id) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

function TrendBadge({ value }: { value: number | null }) {
  if (value === null || value === undefined) {
    return <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>—</span>;
  }
  const isPositive = value >= 0;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 8px',
        borderRadius: 12,
        fontSize: '0.8rem',
        fontWeight: 700,
        background: isPositive ? '#d1fae5' : '#fee2e2',
        color: isPositive ? '#065f46' : '#991b1b',
      }}
    >
      {isPositive ? '↑' : '↓'} {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export const GeographicBreakdownReport: React.FC<Props> = ({
  data,
  filters,
  onFilterChange,
  loading,
}) => {
  const [options, setOptions] = useState<FilterOptionsResponse | null>(null);
  const [fetching, setFetching] = useState(false);

  const userScope: UserScope | null = options?.userScope ?? null;

  useEffect(() => {
    let cancelled = false;
    setFetching(true);
    dashboardApiService
      .getFilterOptions(
        filters.provinceId || undefined,
        filters.districtId || undefined,
      )
      .then((res) => {
        if (!cancelled) setOptions(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => { cancelled = true; };
  }, [filters.provinceId, filters.districtId]);

  useEffect(() => {
    if (!userScope) return;
    // Auto-lock filters based on RBAC scope (only with valid UUIDs)
    if (userScope.role === 'REGION_ADMIN' && isValidUuid(userScope.regionId) && !filters.regionId) {
      onFilterChange({ regionId: userScope.regionId, provinceId: '', districtId: '', villageId: '' });
    }
    if (userScope.role === 'PROVINCE_ADMIN' && isValidUuid(userScope.provinceId)) {
      const regionId = isValidUuid(userScope.regionId) ? userScope.regionId : '';
      if (regionId && !filters.regionId) {
        onFilterChange({
          regionId,
          provinceId: userScope.provinceId,
          districtId: '',
          villageId: '',
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userScope, options]);

  const toOptions = (items: Array<{ id: string; name: string }> | undefined, withAll = true): SelectOption[] => {
    const mapped = (items ?? []).map((i) => ({ label: i.name, value: i.id }));
    return withAll ? [{ label: 'ທັງໝົດ', value: '' }, ...mapped] : mapped;
  };

  const handleRegionChange = (value: string) => {
    onFilterChange({ regionId: value, provinceId: '', districtId: '', villageId: '' });
  };

  const handleProvinceChange = (value: string) => {
    onFilterChange({ provinceId: value, districtId: '', villageId: '' });
  };

  const handleDistrictChange = (value: string) => {
    onFilterChange({ districtId: value, villageId: '' });
  };

  const isRegionLocked =
    (userScope?.role === 'REGION_ADMIN' && isValidUuid(userScope.regionId)) ||
    (userScope?.role === 'PROVINCE_ADMIN' && isValidUuid(userScope.provinceId));
  const isProvinceLocked = userScope?.role === 'PROVINCE_ADMIN' && isValidUuid(userScope.provinceId);

  const items = data?.data ?? [];
  const hasData = items.length > 0;

  return (
    <div className="card-surface">
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <h3 className="card-title" style={{ margin: 0 }}>ການແຈກຢາຍຕາມພື້ນທີ່</h3>
      </div>

      {/* Geographic Filters Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', alignItems: 'flex-end', marginBottom: 20 }}>
        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ພາກ</label>
          <Dropdown
            value={filters.regionId}
            options={toOptions(options?.regions)}
            onChange={(e) => handleRegionChange(String(e.value ?? ''))}
            placeholder="ເລືອກພາກ"
            loading={fetching}
            disabled={isRegionLocked}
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
            loading={fetching}
            disabled={isProvinceLocked || (!filters.regionId && !isProvinceLocked)}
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
            loading={fetching}
            disabled={!filters.provinceId}
            className="w-full"
          />
        </div>

        <div className="flex flex-column gap-1">
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ບ້ານ</label>
          <Dropdown
            value={filters.villageId}
            options={toOptions(options?.villages)}
            onChange={(e) => onFilterChange({ villageId: String(e.value ?? '') })}
            placeholder="ເລືອກບ້ານ"
            loading={fetching}
            disabled={!filters.districtId}
            className="w-full"
          />
        </div>
      </div>

      {loading ? (
        <div style={{ minHeight: 260, borderRadius: 8, overflow: 'hidden' }}>
          <div className="ds-skeleton-shimmer" style={{ height: '100%', width: '100%' }} />
        </div>
      ) : !hasData ? (
        <ZeroState message="ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້ ກະລຸນາລ້າງຕົວກອງໃໝ່." />
      ) : (
        <div className="overflow-x-auto" style={{ marginTop: 12 }}>
            <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
                  {items[0]?.parentName && (
                    <th style={{ padding: '12px 16px', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb' }}>ພາກ</th>
                  )}
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb' }}>ແຂວງ</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb', textAlign: 'center' }}>ຈຳນວນຄົນຕອບ</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb', textAlign: 'center' }}>ຄະແນນສະເລ່ຍ</th>
                  <th style={{ padding: '12px 16px', fontWeight: 700, color: '#374151', borderBottom: '1px solid #e5e7eb', textAlign: 'center' }}>ການເຕີບໂຕ</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} style={{ transition: 'background 0.15s ease' }} className="hover-row">
                    {item.parentName && (
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', color: '#727780', fontSize: '0.85rem' }}>
                        {item.parentName}
                      </td>
                    )}
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', fontWeight: 600, color: '#191c1e' }}>
                      {item.name}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', textAlign: 'center', color: '#42474f' }}>
                      {item.totalResponses.toLocaleString()}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', textAlign: 'center', fontWeight: 700, color: '#00355f' }}>
                      {item.averageRating.toFixed(2)}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6', textAlign: 'center' }}>
                      <TrendBadge value={item.responseGrowth} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
  );
};

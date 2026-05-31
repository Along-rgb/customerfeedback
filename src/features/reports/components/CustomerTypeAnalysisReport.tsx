'use client';

import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { ProgressBar } from 'primereact/progressbar';
import { Dropdown } from 'primereact/dropdown';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import type { CustomerTypeAnalysisResponse } from '@/features/reports/types';
import type { CustomerType } from '@/types/v1';
import type { FilterOptionsResponse } from '@/features/dashboard/types';
import { customerTypeApiService } from '@/features/settings/customer-types/services/customer-type.service';
import { dashboardApiService } from '@/features/dashboard/services/dashboard.service';
import { ZeroState } from '@/features/dashboard/components/ZeroState';

interface SelectOption {
  label: string;
  value: string;
}

interface Props {
  data: CustomerTypeAnalysisResponse | null;
  loading?: boolean;
}

const STAR_COLORS: Record<string, string> = {
  '5': '#059669',
  '4': '#10b981',
  '3': '#f59e0b',
  '2': '#f97316',
  '1': '#dc2626',
};

export const CustomerTypeAnalysisReport: React.FC<Props> = ({ data, loading }) => {
  const [customerTypesList, setCustomerTypesList] = useState<CustomerType[]>([]);
  const [options, setOptions] = useState<FilterOptionsResponse | null>(null);
  const [fetching, setFetching] = useState(false);
  const [selectedCustomerType, setSelectedCustomerType] = useState<string>('');
  const [chartProvinceId, setChartProvinceId] = useState<string>('');
  const [chartDistrictId, setChartDistrictId] = useState<string>('');
  const [chartVillageId, setChartVillageId] = useState<string>('');
  const chartWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    customerTypeApiService.list().then((list) => {
      if (!cancelled) setCustomerTypesList(list);
    }).catch(() => {
      // silently fail — fallback to customerTypeName
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setFetching(true);
    dashboardApiService
      .getFilterOptions(
        chartProvinceId || undefined,
        chartDistrictId || undefined,
      )
      .then((res) => {
        if (!cancelled) setOptions(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setFetching(false);
      });
    return () => { cancelled = true; };
  }, [chartProvinceId, chartDistrictId]);

  const descriptionMap = React.useMemo(() => {
    const map = new Map<string, string>();
    customerTypesList.forEach((ct) => {
      map.set(ct.id, ct.description || ct.name);
    });
    return map;
  }, [customerTypesList]);

  const toOptions = (items: Array<{ id: string; name: string }> | undefined, withAll = true): SelectOption[] => {
    const mapped = (items ?? []).map((i) => ({ label: i.name, value: i.id }));
    return withAll ? [{ label: 'ທັງໝົດ', value: '' }, ...mapped] : mapped;
  };

  const handleChartProvinceChange = (value: string) => {
    setChartProvinceId(value);
    setChartDistrictId('');
    setChartVillageId('');
  };

  const handleChartDistrictChange = (value: string) => {
    setChartDistrictId(value);
    setChartVillageId('');
  };

  const handleChartVillageChange = (value: string) => {
    setChartVillageId(value);
  };

  const handleDownloadChart = async () => {
    const wrap = chartWrapRef.current;
    if (!wrap) return;
    try {
      const canvas = await html2canvas(wrap, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
      });
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.download = 'customer-type-chart.png';
        a.href = URL.createObjectURL(blob);
        a.click();
      }, 'image/png');
    } catch {
      // silently fail
    }
  };

  if (loading) {
    return (
      <div className="card-surface" style={{ minHeight: 360 }}>
        <div className="ds-skeleton-shimmer" style={{ height: 320, width: '100%', borderRadius: 8 }} />
      </div>
    );
  }

  if (!data?.customerTypes?.length) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ວິເຄາະຕາມປະເພດຜູ້ຊົມໃຊ້</h3>
        </div>
        <ZeroState message="ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້ ກະລຸນາລ້າງຕົວກອງໃໝ່." />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid">
        {data.customerTypes.map((item) => (
          <div key={item.customerTypeId} className="col-12 md:col-6 lg:col-4">
            <div className="card-surface" style={{ height: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <h4 style={{ margin: 0, fontSize: '1rem', color: '#191c1e' }}>{descriptionMap.get(item.customerTypeId) || item.customerTypeName}</h4>
                <span
                  style={{
                    fontSize: '1.4rem',
                    fontWeight: 700,
                    color: '#00355f',
                  }}
                >
                  {item.averageRating.toFixed(2)}
                </span>
              </div>
              <div style={{ color: '#727780', fontSize: '0.85rem', marginBottom: 12 }}>
                {item.totalResponses.toLocaleString()} ຄຳຕອບ
              </div>

              <div className="space-y-2" style={{ marginBottom: 16 }}>
                {Object.entries(item.ratingDistribution).map(([rating, count]) => {
                  const pct = item.totalResponses > 0 ? (count / item.totalResponses) * 100 : 0;
                  return (
                    <div key={rating} className="flex align-items-center gap-2">
                      <span style={{ width: 40, fontWeight: 600, color: STAR_COLORS[rating] ?? '#42474f', fontSize: '0.8rem' }}>
                        {rating}★
                      </span>
                      <div style={{ flex: 1 }}>
                        <ProgressBar
                          value={pct}
                          showValue={false}
                          style={{ height: 18, background: '#f3f4f6', borderRadius: 4 }}
                          color={STAR_COLORS[rating]}
                        />
                      </div>
                      <span style={{ width: 50, textAlign: 'right', fontSize: '0.8rem', color: '#727780' }}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 12 }}>
                <div style={{ fontSize: '0.8rem', color: '#727780', marginBottom: 8, fontWeight: 600 }}>ໝໍ້ນັບໄຟ</div>
                <div className="grid" style={{ gap: 8 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>1-Phase</div>
                    <div style={{ fontWeight: 700, color: '#191c1e' }}>{item.totalMonoPhaseMeter.toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>3-Phase</div>
                    <div style={{ fontWeight: 700, color: '#191c1e' }}>{item.totalThreePhaseMeter.toLocaleString()}</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>100 kVA</div>
                    <div style={{ fontWeight: 700, color: '#191c1e' }}>{item.totalTransformer100kVA.toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="card-surface">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <h3 className="card-title" style={{ margin: 0 }}>ວິເຄາະກຣາຟຕາມປະເພດຜູ້ຊົມໃຊ້</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', minWidth: 480 }}>
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເລືອກຕາມປະເພດຜູ້ຊົມໃຊ້</label>
              <Dropdown
                value={selectedCustomerType}
                options={[
                  { label: 'ທັງໝົດ', value: '' },
                  ...data.customerTypes.map((item) => ({
                    label: descriptionMap.get(item.customerTypeId) || item.customerTypeName,
                    value: item.customerTypeId,
                  })),
                ]}
                onChange={(e) => setSelectedCustomerType(String(e.value ?? ''))}
                placeholder="ເລືອກຕາມປະເພດຜູ້ຊົມໃຊ້"
                className="w-full"
              />
            </div>
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ແຂວງ</label>
              <Dropdown
                value={chartProvinceId}
                options={toOptions(options?.provinces)}
                onChange={(e) => handleChartProvinceChange(String(e.value ?? ''))}
                placeholder="ເລືອກແຂວງ"
                loading={fetching}
                className="w-full"
              />
            </div>
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ເມືອງ</label>
              <Dropdown
                value={chartDistrictId}
                options={toOptions(options?.districts)}
                onChange={(e) => handleChartDistrictChange(String(e.value ?? ''))}
                placeholder="ເລືອກເມືອງ"
                loading={fetching}
                disabled={!chartProvinceId}
                className="w-full"
              />
            </div>
            <div className="flex flex-column gap-1">
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#42474f' }}>ບ້ານ</label>
              <Dropdown
                value={chartVillageId}
                options={toOptions(options?.villages)}
                onChange={(e) => handleChartVillageChange(String(e.value ?? ''))}
                placeholder="ເລືອກບ້ານ"
                loading={fetching}
                disabled={!chartDistrictId}
                className="w-full"
              />
            </div>
          </div>
        </div>
        <div ref={chartWrapRef} style={{ height: 400 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.customerTypes
                .filter((item) => !selectedCustomerType || item.customerTypeId === selectedCustomerType)
                .map((item) => ({
                  name: descriptionMap.get(item.customerTypeId) || item.customerTypeName,
                  averageRating: item.averageRating,
                  totalResponses: item.totalResponses,
                }))}
              margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
            >
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#60a5fa" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: '#727780' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
                interval={0}
                angle={-30}
                textAnchor="end"
                height={80}
              />
              <YAxis
                domain={[0, 5]}
                tick={{ fontSize: 12, fill: '#727780' }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                contentStyle={{
                  background: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 8,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  fontSize: '0.85rem',
                }}
                formatter={(value) => [Number(value ?? 0).toFixed(2), 'ຄະແນນສະເລ່ຍ']}
              />
              <Bar
                dataKey="averageRating"
                fill="url(#barGradient)"
                radius={[6, 6, 0, 0]}
                maxBarSize={56}
              >
                <LabelList
                  dataKey="averageRating"
                  position="top"
                  formatter={(v) => Number(v ?? 0).toFixed(1)}
                  style={{ fontSize: 12, fontWeight: 700, fill: '#1e40af' }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <button
            onClick={handleDownloadChart}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 16px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              background: '#ffffff',
              color: '#374151',
              fontSize: '0.9rem',
              fontWeight: 600,
              fontFamily: "'Phetsarath', 'Noto Sans Lao', system-ui, sans-serif",
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; }}
          >
            <i className="pi pi-download" style={{ fontSize: '0.8rem' }} />
            ດາວໂຫລດຮູປກຮາຟ
          </button>
        </div>
      </div>
    </div>
  );
};

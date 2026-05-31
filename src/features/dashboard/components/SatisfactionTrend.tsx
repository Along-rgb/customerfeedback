'use client';

import React, { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import type { SatisfactionTrendResponse } from '@/features/dashboard/types';
import { ZeroState } from './ZeroState';

Chart.register(...registerables);

interface SatisfactionTrendProps {
  data: SatisfactionTrendResponse | null;
  loading?: boolean;
  groupBy: 'day' | 'week' | 'month';
  onGroupByChange: (groupBy: 'day' | 'week' | 'month') => void;
}

export const SatisfactionTrend: React.FC<SatisfactionTrendProps> = ({
  data,
  loading,
  groupBy,
  onGroupByChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !data || data.series.length === 0) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const labels = data.series.map((d) => d.periodLabel || d.period);
    const mainData = data.series.map((d) => (d.averageRating === null ? null : d.averageRating));
    const smaData = data.series.map((d) => (d.movingAverage3 === null ? null : d.movingAverage3));

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'ຄະແນນສະເລ່ຍ',
            data: mainData,
            borderColor: '#004F9F',
            backgroundColor: 'rgba(0,79,159,0.22)',
            borderWidth: 4,
            borderCapStyle: 'round',
            borderJoinStyle: 'round',
            pointRadius: 7,
            pointBackgroundColor: '#ffffff',
            pointBorderColor: '#004F9F',
            pointBorderWidth: 3,
            pointHoverRadius: 9,
            pointHoverBackgroundColor: '#004F9F',
            pointHoverBorderColor: '#ffffff',
            fill: true,
            tension: 0.3,
            spanGaps: true,
            segment: {
              borderDash: (ctx) => {
                const start = Math.min(ctx.p0DataIndex, ctx.p1DataIndex);
                const end = Math.max(ctx.p0DataIndex, ctx.p1DataIndex);
                const hasNull = mainData.slice(start + 1, end).some((v) => v === null);
                return hasNull ? [6, 6] : undefined;
              },
            },
          },
          {
            label: 'SMA (3 ຊ່ວງ)',
            data: smaData,
            borderColor: 'rgba(107, 114, 128, 0.75)',
            backgroundColor: 'transparent',
            borderWidth: 3,
            pointRadius: 0,
            fill: false,
            tension: 0.4,
            spanGaps: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'top',
            labels: { font: { family: "'Noto Sans Lao', 'Lato', sans-serif", size: 14, weight: 'bold' }, color: '#111827' },
          },
          tooltip: {
            backgroundColor: '#ffffff',
            titleColor: '#111827',
            bodyColor: '#374151',
            borderColor: '#e5e7eb',
            borderWidth: 1,
            padding: 12,
            titleFont: { family: "'Noto Sans Lao', 'Lato', sans-serif", size: 14, weight: 'bold' },
            bodyFont: { family: "'Noto Sans Lao', 'Lato', sans-serif", size: 13, weight: 'normal' },
            callbacks: {
              label: (context) => {
                const val = context.parsed.y;
                return val === null ? `${context.dataset.label}: N/A` : `${context.dataset.label}: ${Number(val).toFixed(2)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { color: '#d1d5db', lineWidth: 1 },
            border: { display: true, color: '#9ca3af', width: 1 },
            ticks: { font: { family: "'Noto Sans Lao', 'Lato', sans-serif", size: 12, weight: 'normal' }, color: '#374151' },
          },
          y: {
            min: 0,
            max: 5.5,
            grid: { color: '#d1d5db', lineWidth: 1 },
            border: { display: true, color: '#9ca3af', width: 1 },
            ticks: { font: { family: "'Noto Sans Lao', 'Lato', sans-serif", size: 12, weight: 'normal' }, color: '#374151' },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data]);

  if (loading) {
    return (
      <div className="card-surface" style={{ minHeight: 320 }}>
        <div className="ds-skeleton-shimmer" style={{ height: 280, width: '100%', borderRadius: 8 }} />
      </div>
    );
  }

  if (!data?.series?.length) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ແນວໂນ້ມຄວາມພຶງພໍໃຈ</h3>
        </div>
        <ZeroState />
      </div>
    );
  }

  return (
    <div className="card-surface">
      <div className="card-header">
        <h3 className="card-title">ແນວໂນ້ມຄວາມພຶງພໍໃຈ</h3>
        <div className="flex gap-1">
          {(['day', 'week', 'month'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGroupByChange(g)}
              style={{
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #e5e7eb',
                background: groupBy === g ? '#00355f' : '#ffffff',
                color: groupBy === g ? '#ffffff' : '#42474f',
                fontFamily: 'var(--font-body)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.15s ease, color 0.15s ease',
              }}
            >
              {g === 'day' ? 'ມື້' : g === 'week' ? 'ອາທິດ' : 'ເດືອນ'}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-container">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};

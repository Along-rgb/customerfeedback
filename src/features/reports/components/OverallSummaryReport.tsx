'use client';

import React from 'react';
import { ProgressBar } from 'primereact/progressbar';
import { Button } from 'primereact/button';
import html2canvas from 'html2canvas';
import type { OverallSummaryResponse } from '@/features/reports/types';
import { ZeroState } from '@/features/dashboard/components/ZeroState';

interface Props {
  data: OverallSummaryResponse | null;
  loading?: boolean;
}

const STAR_BAR_COLORS: Record<number, string> = {
  5: '#059669',
  4: '#10b981',
  3: '#f59e0b',
  2: '#f97316',
  1: '#dc2626',
};

/* ---------- Sparkline (SVG) ---------- */
function Sparkline({ data, color = '#2563eb' }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) return null;
  const W = 90, H = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 4) - 2;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- Stars ---------- */
function Stars({ count, size = 14 }: { count: number; size?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} style={{ color: '#fbbf24', fontSize: size, marginRight: 1 }}>★</span>
      ))}
    </>
  );
}

/* ---------- Main Component ---------- */
export const OverallSummaryReport: React.FC<Props> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="col-12 md:col-4">
              <div className="card-surface" style={{ minHeight: 120 }}>
                <div className="ds-skeleton-shimmer" style={{ height: 80, width: '100%', borderRadius: 8 }} />
              </div>
            </div>
          ))}
        </div>
        <div className="card-surface" style={{ minHeight: 260 }}>
          <div className="ds-skeleton-shimmer" style={{ height: 220, width: '100%', borderRadius: 8 }} />
        </div>
        <div className="card-surface" style={{ minHeight: 200 }}>
          <div className="ds-skeleton-shimmer" style={{ height: 160, width: '100%', borderRadius: 8 }} />
        </div>
      </div>
    );
  }

  if (!data || data.totalResponses === 0) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ສະຫຼຸບຄວາມພຶງພໍໃຈທັງໝົດ</h3>
        </div>
        <ZeroState message="ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້ ກະລຸນາລ້າງຕົວກອງໃໝ່." />
      </div>
    );
  }

  const ratingDistribution = data.ratingDistribution ?? {};
  const maxCount = Math.max(...Object.values(ratingDistribution), 1);
  const totalResponses = data.totalResponses;
  const distTotal = Object.values(ratingDistribution).reduce((a, b) => a + b, 0);

  const mockSparklineRating = [2.0, 2.5, 2.2, 3.0, 3.5, 3.2, 4.0];
  const mockSparklineResponses = [5, 8, 6, 12, 15, 10, totalResponses];

  const kpiCards = [
    {
      label: 'ຄະແນນສະເລ່ຍ',
      value: data.averageRating.toFixed(2),
      sub: '/ 5.00',
      icon: 'pi pi-star-fill',
      iconBg: '#dbeafe',
      iconColor: '#2563eb',
      spark: mockSparklineRating,
      sparkColor: '#2563eb',
    },
    {
      label: 'ຈຳນວນຜູ້ຕອບແບບສຳຫຼວດ',
      value: totalResponses.toLocaleString(),
      sub: 'ຄົນ',
      icon: 'pi pi-users',
      iconBg: '#dcfce7',
      iconColor: '#16a34a',
      spark: mockSparklineResponses,
      sparkColor: '#16a34a',
    },
    {
      label: 'ແບບສຳຫຼວດ',
      value: data.surveyTitle || '—',
      sub: 'ແບບສຳຫຼວດຫຼ້າສຸດ',
      icon: 'pi pi-file-edit',
      iconBg: '#e0e7ff',
      iconColor: '#4f46e5',
      spark: [] as number[],
      sparkColor: '#4f46e5',
    },
  ];

  return (
    <div className="space-y-4">
      {/* ====== KPI Cards ====== */}
      <div className="grid">
        {kpiCards.map((card, idx) => (
          <div key={idx} className="col-12 md:col-4">
            <div className="card-surface" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '1.25rem 1.5rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: card.iconBg,
                  color: card.iconColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.15rem',
                  flexShrink: 0,
                }}>
                  <i className={card.icon} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.75rem', color: '#727780', fontWeight: 600, marginBottom: 2 }}>
                    {card.label}
                  </div>
                  <div style={{
                    fontSize: card.value.length > 6 ? '1.3rem' : '1.7rem',
                    fontWeight: 700,
                    color: '#2563eb',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '16rem',
                  }} title={String(card.value)}>
                    {card.value}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: 2 }}>
                    {card.sub}
                  </div>
                </div>
              </div>
              {card.spark.length > 1 && (
                <div style={{ flexShrink: 0 }}>
                  <Sparkline data={card.spark} color={card.sparkColor} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ====== Rating Distribution ====== */}
      <div className="card-surface">
        <div className="card-header" style={{ marginBottom: 8 }}>
          <h3 className="card-title">ການແຈກຢາຍຄະແນນ</h3>
        </div>
        <div className="space-y-3" style={{ paddingTop: 4 }}>
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingDistribution[rating] ?? 0;
            const pct = distTotal > 0 ? (count / distTotal) * 100 : 0;
            const barPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
            return (
              <div key={rating} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 90,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  fontWeight: 700,
                  color: STAR_BAR_COLORS[rating],
                  fontSize: '0.9rem',
                  flexShrink: 0,
                }}>
                  <span style={{ width: 10, textAlign: 'center' }}>{rating}</span>
                  <Stars count={rating} size={13} />
                </div>
                <div style={{ flex: 1 }}>
                  <ProgressBar
                    value={barPct}
                    showValue={false}
                    style={{ height: 22, background: '#f3f4f6', borderRadius: 6, overflow: 'hidden' }}
                    color={STAR_BAR_COLORS[rating]}
                  />
                </div>
                <div style={{
                  width: 90,
                  textAlign: 'right',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#42474f',
                  flexShrink: 0,
                }}>
                  {count.toLocaleString()} ({pct.toFixed(1)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ====== Vertical Bar Chart ====== */}
      <div className="card-surface">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 className="card-title" style={{ margin: 0 }}>ການແຈກຢາຍຄະແນນ </h3>
          <Button
            icon="pi pi-download"
            label="ດາວໂຫຼດ"
            onClick={async () => {
              const node = document.getElementById('rating-chart-block');
              if (!node) return;
              try {
                const canvas = await html2canvas(node, {
                  scale: 2,
                  backgroundColor: '#ffffff',
                  useCORS: true,
                });
                const pngUrl = canvas.toDataURL('image/png');
                const a = document.createElement('a');
                a.href = pngUrl;
                a.download = 'rating_distribution_chart.png';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
              } catch {
                // silently ignore
              }
            }}
            style={{ background: '#059669', borderColor: '#059669', fontSize: '1rem' }}
          />
        </div>
        <div id="rating-chart-block" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: 24, overflowX: 'auto' }}>
          {/* Chart */}
          <div style={{ flex: '0 0 auto', minWidth: 0 }}>
            <svg width={480} height={320} viewBox="0 0 480 320">
              {/* Background */}
              <rect width={480} height={320} fill="#ffffff" />
              {/* Grid lines */}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <line
                  key={i}
                  x1={50}
                  y1={280 - (i * 50)}
                  x2={480}
                  y2={280 - (i * 50)}
                  stroke="#e5e7eb"
                  strokeWidth={1}
                  strokeDasharray={i === 0 ? 'none' : '4 4'}
                />
              ))}
              {/* Bars */}
              {[1, 2, 3, 4, 5].map((rating, idx) => {
                const count = ratingDistribution[rating] ?? 0;
                const barHeight = maxCount > 0 ? (count / maxCount) * 250 : 0;
                const x = 70 + idx * 80;
                const y = 280 - barHeight;
                return (
                  <g key={rating}>
                    <rect
                      x={x}
                      y={y}
                      width={50}
                      height={barHeight}
                      fill={STAR_BAR_COLORS[rating]}
                      rx={4}
                      ry={4}
                    />
                    <text
                      x={x + 25}
                      y={y - 8}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={600}
                      fill="#374151"
                    >
                      {count}
                    </text>
                    <text
                      x={x + 25}
                      y={298}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={600}
                      fill="#374151"
                    >
                      {rating}★
                    </text>
                  </g>
                );
              })}
              {/* Y-axis labels */}
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const value = Math.round((maxCount / 5) * i);
                return (
                  <text
                    key={i}
                    x={42}
                    y={285 - (i * 50)}
                    textAnchor="end"
                    fontSize={11}
                    fill="#6b7280"
                  >
                    {value}
                  </text>
                );
              })}
              {/* Axis lines */}
              <line x1={50} y1={280} x2={480} y2={280} stroke="#d1d5db" strokeWidth={1} />
              <line x1={50} y1={30} x2={50} y2={280} stroke="#d1d5db" strokeWidth={1} />
            </svg>
          </div>

          {/* Legend */}
          <div style={{ flex: '0 0 280px', minWidth: 0 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#374151', marginBottom: 12 }}>
              ລາຍລະອຽດຄະແນນ
            </div>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = ratingDistribution[rating] ?? 0;
                const pct = distTotal > 0 ? (count / distTotal) * 100 : 0;
                return (
                  <div
                    key={rating}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 6,
                      background: '#f8fafc',
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: STAR_BAR_COLORS[rating],
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontSize: '0.8rem', color: '#42474f', flex: 1 }}>
                      {rating}★&nbsp;&nbsp;ຈຳນວນ {count.toLocaleString()} ຄົນ&nbsp;&nbsp;ຄິດເປັນຄ່າສະເລ່ຍ {pct.toFixed(1)}%
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 6, background: '#ecfdf5' }}>
              <div style={{ fontSize: '0.8rem', color: '#065f46', fontWeight: 600, marginBottom: 4 }}>
                ລວມ: {distTotal.toLocaleString()} ຄົນ
              </div>
              <div style={{ fontSize: '0.8rem', color: '#065f46', fontWeight: 600, marginBottom: 4 }}>
                ຄ່າສະເລ່ຍຄວາມພຶງພໍໃຈທັງໝົດຂອງແບບຟອມ {data.surveyTitle || '—'}: {data.averageRating.toFixed(2)}/5
              </div>
              <div style={{ fontSize: '0.8rem', color: '#065f46', fontWeight: 600 }}>
                ຄິດເປັນ {((data.averageRating / 5) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

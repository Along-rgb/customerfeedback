'use client';

import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Dropdown } from 'primereact/dropdown';
import type { SectionGraphResponse } from '@/features/reports/types';
import { ZeroState } from '@/features/dashboard/components/ZeroState';
import { sanitizeRichText } from '@/lib/utils';

interface SectionOption {
  sectionId: string;
  sectionTitle: string;
}

interface Props {
  data: SectionGraphResponse | null;
  loading?: boolean;
  sections?: SectionOption[];
  selectedSectionId?: string;
  onSectionChange?: (sectionId: string) => void;
}

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#1d4ed8', '#1e40af'];

interface TooltipPayloadItem {
  payload: {
    cleanQuestionText: string;
    averageScore: number;
    answerCount: number;
    percentage: number;
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: '12px 14px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        maxWidth: 280,
        fontSize: '0.85rem',
        lineHeight: 1.5,
      }}
    >
      <div style={{ fontWeight: 700, color: '#191c1e', marginBottom: 6 }}>
        {item.cleanQuestionText}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, color: '#42474f' }}>
        <span>ຄະແນນສະເລ່ຍ:</span>
        <span style={{ fontWeight: 700, color: '#2563eb' }}>{item.averageScore.toFixed(1)}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, color: '#42474f', marginTop: 4 }}>
        <span>ຈຳນວນຄຳຕອບ:</span>
        <span style={{ fontWeight: 700, color: '#2563eb' }}>{item.answerCount.toLocaleString()}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, color: '#42474f', marginTop: 4 }}>
        <span>ສັດສ່ວນ:</span>
        <span style={{ fontWeight: 700, color: '#2563eb' }}>{item.percentage.toFixed(1)}%</span>
      </div>
    </div>
  );
}

function stripHtml(html: string): string {
  if (typeof window === 'undefined') {
    return html
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/<[^>]*>?/gm, '');
  }
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

function TruncatedQuestionText({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el) {
      setIsTruncated(el.scrollWidth > el.clientWidth);
    }
  }, [text]);

  return (
    <span
      ref={ref}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      style={{
        fontSize: '0.82rem',
        color: '#42474f',
        fontWeight: 600,
        lineHeight: 1.5,
        flex: 1,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        position: 'relative',
        display: 'block',
      }}
    >
      {text}
      {show && isTruncated && (
        <span
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            background: '#ffffff',
            color: '#000000',
            padding: '8px 12px',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            fontSize: '0.82rem',
            fontFamily: 'var(--font-body)',
            whiteSpace: 'normal',
            maxWidth: 320,
            zIndex: 1000,
            marginBottom: 6,
            lineHeight: 1.5,
            border: '1px solid #e5e7eb',
            pointerEvents: 'none',
          }}
        >
          {text}
        </span>
      )}
    </span>
  );
}

export const SectionGraphReport: React.FC<Props> = ({
  data,
  loading,
  sections = [],
  selectedSectionId,
  onSectionChange,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    const node = contentRef.current;
    if (!node) return;

    try {
      const canvas = await html2canvas(node, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Strip all scroll constraints and force nowrap on flex containers
          // so the full detail list renders side-by-side with the chart
          const elements = clonedDoc.querySelectorAll('*');
          elements.forEach((el) => {
            const htmlEl = el as HTMLElement;
            const st = htmlEl.style;
            st.maxHeight = 'none';
            st.overflowY = 'visible';
            st.overflowX = 'visible';
            if (st.flexWrap === 'wrap') {
              st.flexWrap = 'nowrap';
            }
          });
        },
      });
      canvas.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        a.download = 'section-graph-report.png';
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

  if (!data) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ວິເຄາະກຣາຟຕາມພາກ</h3>
        </div>
        <ZeroState message="ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້ ກະລຸນາເລືອກແບບສຳຫຼວດ ແລ້ວລອງໃໝ່." />
      </div>
    );
  }

  const chartData = data.chartData ?? [];
  const hasChartData = chartData.length > 0;

  // Normalize scores to percentages for bar chart
  const totalScore = chartData.reduce((sum, d) => sum + d.averageScore, 0);
  const maxScore = Math.max(5, ...chartData.map((d) => d.averageScore));
  const normalizedData = chartData.map((item, idx) => ({
    ...item,
    shortLabel: `ຄຳຖາມ ${idx + 1}`,
    percentage: totalScore > 0 ? (item.averageScore / totalScore) * 100 : 0,
    cleanQuestionText: stripHtml(item.questionText),
  }));

  const overallAverage =
    chartData.length > 0
      ? chartData.reduce((sum, d) => sum + d.averageScore, 0) / chartData.length
      : 0;

  // Dynamic chart height: grows with more bars, capped at 520
  const chartHeight = Math.min(520, Math.max(380, normalizedData.length * 48));
  const needsScroll = normalizedData.length >= 7;
  const chartMinWidth = Math.max(400, normalizedData.length * 56);

  return (
    <div className="space-y-4">
      {/* Section Header Card */}
      <div className="card-surface">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: '#eff6ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <i
                className="pi pi-file-edit"
                style={{ fontSize: '1.25rem', color: '#2563eb' }}
              />
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#727780',
                  fontWeight: 600,
                  marginBottom: 4,
                }}
              >
                ແຕ່ລະ section ຂອງແບບຟອມ
              </div>
              {sections.length > 0 && onSectionChange ? (
                <Dropdown
                  value={selectedSectionId}
                  options={sections.map((s) => ({
                    ...s,
                    sectionTitle: stripHtml(s.sectionTitle),
                  }))}
                  optionLabel="sectionTitle"
                  optionValue="sectionId"
                  onChange={(e) => onSectionChange(e.value)}
                  placeholder="ເລືອກຕາມ section"
                  style={{
                    minWidth: 220,
                    fontSize: '1rem',
                    fontWeight: 700,
                  }}
                  panelStyle={{ minWidth: 260 }}
                  className="p-inputtext-sm"
                />
              ) : (
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.3rem',
                    color: '#191c1e',
                    fontWeight: 700,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(data.sectionTitle),
                  }}
                />
              )}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: '#727780' }}>
              ຈຳນວນຄຳຕອບ
            </div>
            <div
              style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: '#2563eb',
              }}
            >
              {data.totalResponses.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Chart Card */}
      {hasChartData ? (
        <div className="card-surface">
          {/* Card Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <i
                  className="pi pi-chart-bar"
                  style={{ fontSize: '1.1rem', color: '#2563eb' }}
                />
              </div>
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: '#191c1e',
                  }}
                >
                  ສັງລວມການຕອບ
                </h3>
                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#727780',
                    marginTop: 2,
                  }}
                >
                  ພບຕົວຢ່າງ ການອິງເກນຄຳຕອບ ຈາກຜູ້ຕອບແບບສອບຖາມ
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <button
                type="button"
                onClick={handleDownload}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  background: '#ffffff',
                  color: '#374151',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  fontFamily: "'Phetsarath', 'Noto Sans Lao', system-ui, sans-serif",
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#ffffff'; }}
              >
                <i className="pi pi-download" style={{ fontSize: '0.8rem' }} />
                ດາວໂຫຼດ
              </button>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: '#f8fafc',
                  border: '1px solid #e5e7eb',
                  fontSize: '0.85rem',
                }}
              >
                <i
                  className="pi pi-users"
                  style={{ color: '#2563eb', fontSize: '0.9rem' }}
                />
                <span style={{ color: '#727780' }}>ຈຳນວນຜູ້ຕອບ</span>
                <span style={{ fontWeight: 700, color: '#2563eb' }}>
                  {data.totalResponses.toLocaleString()}
                </span>
                <span style={{ color: '#727780' }}>ຄຳຕອບ</span>
              </div>
            </div>
          </div>

          {/* Content: Vertical Bar Chart + Detail Panel */}
          <div ref={contentRef}>
            <div
              style={{
                display: 'flex',
                gap: 32,
                flexWrap: 'wrap',
              }}
            >
            {/* Left: Vertical Bar Chart */}
            <div style={{ flex: '1 1 400px', minWidth: 0 }}>
              <div
                style={{
                  overflowX: needsScroll ? 'auto' : 'visible',
                  width: '100%',
                  borderRadius: 12,
                }}
              >
                <div
                  style={{
                    width: needsScroll ? chartMinWidth : '100%',
                    minWidth: needsScroll ? chartMinWidth : undefined,
                    background: '#fafbfc',
                    border: '1px solid #e5e7eb',
                    borderRadius: 12,
                    padding: '16px 12px 8px',
                  }}
                >
                  <ResponsiveContainer
                    width={needsScroll ? chartMinWidth : '100%'}
                    height={chartHeight}
                  >
                    <BarChart
                      data={normalizedData}
                      margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                    >
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" />
                          <stop offset="100%" stopColor="#93c5fd" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f3f4f6"
                      />
                      <XAxis
                        dataKey="shortLabel"
                        tick={{ fontSize: 12, fill: '#727780' }}
                        axisLine={{ stroke: '#e5e7eb' }}
                        tickLine={false}
                        interval={0}
                      />
                      <YAxis
                        domain={[0, maxScore]}
                        tick={{ fontSize: 12, fill: '#727780' }}
                        axisLine={false}
                        tickLine={false}
                        width={40}
                      />
                      <Tooltip
                        content={<CustomTooltip />}
                        cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                      />
                      <Bar
                        dataKey="averageScore"
                        radius={[6, 6, 0, 0]}
                        maxBarSize={56}
                      >
                        {normalizedData.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill="url(#barGradient)"
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Overall average below chart */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  marginTop: 16,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 20px',
                    borderRadius: 10,
                    background: '#eff6ff',
                    border: '1px solid #dbeafe',
                  }}
                >
                  <i
                    className="pi pi-chart-line"
                    style={{ color: '#2563eb', fontSize: '1rem' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#727780', fontWeight: 600 }}>
                      ຄະແນນສະເລ່ຍລວມ
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#2563eb', lineHeight: 1.2 }}>
                      {overallAverage.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Question Detail Panel */}
            <div style={{ flex: '0 1 380px', minWidth: 0, maxHeight: 520, overflowY: 'auto', paddingRight: 8 }}>
              <div
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#191c1e',
                  marginBottom: 16,
                  paddingBottom: 10,
                  borderBottom: '1px solid #e5e7eb',
                }}
              >
                ລາຍລະອຽດຄະແນນ
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {normalizedData.map((item, idx) => (
                  <div key={item.questionId}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        marginBottom: 8,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 22,
                          height: 22,
                          borderRadius: 6,
                          background: COLORS[idx % COLORS.length],
                          color: '#ffffff',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          flexShrink: 0,
                          marginTop: 2,
                        }}
                      >
                        {idx + 1}
                      </span>
                      <TruncatedQuestionText text={item.cleanQuestionText} />
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        marginLeft: 32,
                        marginBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          height: 8,
                          background: '#f3f4f6',
                          borderRadius: 4,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(item.percentage, 100)}%`,
                            height: '100%',
                            background: COLORS[idx % COLORS.length],
                            borderRadius: 4,
                            transition: 'width 0.6s ease',
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          color: '#727780',
                          fontWeight: 600,
                          flexShrink: 0,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.averageScore} ({item.percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div
                      style={{
                        marginLeft: 32,
                        fontSize: '0.75rem',
                        color: '#9ca3af',
                      }}
                    >
                      {item.answerCount.toLocaleString()} ຄຳຕອບ
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      ) : (
        <div
          className="card-surface"
          style={{ textAlign: 'center', padding: '40px 20px' }}
        >
          <div
            style={{
              fontSize: '0.95rem',
              color: '#9ca3af',
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            ບໍ່ມີຂໍ້ມູນກຣາຟ
          </div>
          <div style={{ color: '#727780', fontSize: '0.9rem' }}>
            ຍັງບໍ່ມີຂໍ້ມູນກຣາຟສຳລັບພາກນີ້
          </div>
        </div>
      )}
    </div>
  );
};

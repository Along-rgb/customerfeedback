'use client';

import React from 'react';
import Link from 'next/link';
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
import { Button } from 'primereact/button';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { decodeHtmlEntities } from '@/lib/utils';
import { useSurveyResponses } from '../hooks/useSurveyResponses';
import type { SurveyQuestion } from '@/types/v1';

/* ─── Colors ─── */
const CHART_COLORS = [
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#93c5fd',
  '#bfdbfe',
  '#1d4ed8',
  '#1e40af',
  '#0ea5e9',
];

/* ─── Tooltip Types ─── */
interface TooltipPayloadItem {
  name: string;
  value: number;
  color: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

/* ─── Chart Tooltip ─── */
function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
        fontSize: '0.85rem',
        lineHeight: 1.5,
      }}
    >
      <div style={{ fontWeight: 700, color: '#191c1e', marginBottom: 4 }}>
        {label}
      </div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: '#42474f', fontWeight: 600 }}>
          <span style={{ color: p.color }}>{p.name}: </span>
          <span style={{ color: '#191c1e' }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── KPI Card Props ─── */
interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: string;
  iconBg: string;
  iconColor: string;
}

/* ─── KPI Card ─── */
function KpiCard({ label, value, sub, icon, iconBg, iconColor }: KpiCardProps) {
  return (
    <div
      className="card-surface"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '1.25rem 1.5rem',
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          background: iconBg,
          color: iconColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.15rem',
          flexShrink: 0,
        }}
      >
        <i className={icon} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: '0.75rem',
            color: '#727780',
            fontWeight: 600,
            marginBottom: 2,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: String(value).length > 6 ? '1.3rem' : '1.7rem',
            fontWeight: 700,
            color: '#2563eb',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {value}
        </div>
        {sub && (
          <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: 2 }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Strip HTML ─── */
function stripHtml(html: string): string {
  if (typeof window === 'undefined') {
    return html.replace(/<[^>]*>/g, '');
  }
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

/* ─── Main Component ─── */
export function SurveyResponsesClient() {
  const { survey, responses, loading } = useSurveyResponses();

  /* ── Computed Data ── */
  const totalResponses = responses.length;

  const totalQuestions = survey
    ? survey.sections.reduce((sum, sec) => sum + sec.questions.length, 0)
    : 0;

  // Question scores
  const ratingQuestions: SurveyQuestion[] = [];
  if (survey) {
    survey.sections.forEach((sec) => {
      sec.questions.forEach((q) => {
        if (q.type === 'RATING') ratingQuestions.push(q);
      });
    });
  }

  const questionScoreMap = new Map<string, { sum: number; count: number }>();
  ratingQuestions.forEach((q) =>
    questionScoreMap.set(q.id, { sum: 0, count: 0 }),
  );

  responses.forEach((r) => {
    (r.answers ?? []).forEach((a) => {
      if (a.ratingValue && questionScoreMap.has(a.questionId)) {
        const entry = questionScoreMap.get(a.questionId)!;
        entry.sum += a.ratingValue;
        entry.count++;
      }
    });
  });

  const questionScores = ratingQuestions
    .map((q) => {
      const entry = questionScoreMap.get(q.id)!;
      const avg = entry.count > 0 ? entry.sum / entry.count : 0;
      return {
        id: q.id,
        text: stripHtml(decodeHtmlEntities(q.text)),
        avg,
        count: entry.count,
      };
    })
    .filter((q) => q.count > 0)
    .sort((a, b) => b.avg - a.avg);


  if (loading) {
    return (
      <DashboardLayout>
        <main
          className="app-main flex justify-content-center py-5"
          style={{ flex: 1 }}
        >
          <i
            className="pi pi-spin pi-spinner"
            style={{ fontSize: '2rem' }}
          />
        </main>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        {/* Header */}
        <div className="flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h1 className="page-title" style={{ marginBottom: 4 }}>
              {survey?.title
                ? decodeHtmlEntities(survey.title)
                : 'ແບບສຳຫຼວດ'}
            </h1>
            <p className="page-subtitle">ການວິເຄາະຄຳຕອບ</p>
          </div>
          <Link href="/settings/surveys">
            <Button label="ຍ້ອນກັບ" icon="pi pi-arrow-left" outlined />
          </Link>
        </div>

        {responses.length === 0 ? (
          <div
            className="card-surface text-center"
            style={{ padding: '3rem 1rem' }}
          >
            <i
              className="pi pi-inbox"
              style={{
                fontSize: '3rem',
                marginBottom: 12,
                display: 'block',
                color: '#d1d5db',
              }}
            />
            <p
              style={{
                fontSize: '1.1rem',
                fontWeight: 600,
                color: '#6b7280',
                marginBottom: 4,
              }}
            >
              ຍັງບໍ່ມີຄຳຕອບ
            </p>
            <p style={{ fontSize: '0.9rem', color: '#9ca3af' }}>
              ຈະສະແດງຜົນວິເຄາະເມື່ອມີຜູ້ຕອບແບບສຳຫຼວດ
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* KPI Cards */}
            <div className="kpi-grid">
              <KpiCard
                label="ຈຳນວນຄຳຕອບ"
                value={totalResponses.toLocaleString()}
                sub="ຄົນ"
                icon="pi pi-users"
                iconBg="#dbeafe"
                iconColor="#2563eb"
              />
              <KpiCard
                label="ຈຳນວນຄຳຖາມ"
                value={totalQuestions}
                sub="ຄຳຖາມ"
                icon="pi pi-question-circle"
                iconBg="#dcfce7"
                iconColor="#16a34a"
              />
            </div>

            {/* Question Scores */}
            {questionScores.length > 0 && (
              <div className="card-surface">
                <div
                  className="card-header"
                  style={{ marginBottom: 16 }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div className="ds-icon-circle">
                      <i
                        className="pi pi-list"
                        style={{ fontSize: '1rem' }}
                      />
                    </div>
                    <div>
                      <h3
                        className="card-title"
                        style={{ margin: 0 }}
                      >
                        ຄະແນນຕາມຄຳຖາມ
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.8rem',
                          color: '#727780',
                        }}
                      >
                        ຄະແນນສະເລ່ຍສຳລັບຄຳຖາມປະເພດໃຫ້ຄະແນນ
                      </p>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    height: Math.min(
                      520,
                      Math.max(300, questionScores.length * 44),
                    ),
                  }}
                >
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={300}>
                    <BarChart
                      data={questionScores}
                      layout="vertical"
                      margin={{ top: 8, right: 24, left: 8, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="#f3f4f6"
                      />
                      <XAxis
                        type="number"
                        domain={[0, 5]}
                        tick={{ fontSize: 12, fill: '#727780' }}
                        axisLine={{ stroke: '#e5e7eb' }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="text"
                        tick={{
                          fontSize: 11,
                          fill: '#42474f',
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                        width={220}
                        interval={0}
                      />
                      <Tooltip
                        content={<ChartTooltip />}
                        cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                      />
                      <Bar
                        dataKey="avg"
                        radius={[0, 6, 6, 0]}
                        maxBarSize={28}
                      >
                        {questionScores.map((_entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              CHART_COLORS[index % CHART_COLORS.length]
                            }
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </DashboardLayout>
  );
}

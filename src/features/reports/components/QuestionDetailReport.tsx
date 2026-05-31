'use client';

import React from 'react';
import { ProgressBar } from 'primereact/progressbar';
import type { QuestionDetailResponse, QuestionDetailQuestion } from '@/features/reports/types';
import { ZeroState } from '@/features/dashboard/components/ZeroState';
import { sanitizeRichText } from '@/lib/utils';

interface Props {
  data: QuestionDetailResponse | null;
  loading?: boolean;
}

function getQuestionTypeLabel(type: string): string {
  switch (type) {
    case 'SINGLE_CHOICE':
      return 'ຄຳຖາມເລືອກຄຳຕອບດຽວ';
    case 'MULTIPLE_CHOICE':
      return 'ຄຳຖາມເລືອກຫຼາຍຄຳຕອບ';
    case 'TEXT':
      return 'ຄຳຖາມຕອບຂໍ້ຄວາມ';
    case 'RATING':
      return 'ຄຳຖາມໃຫ້ຄະແນນ';
    default:
      return type;
  }
}

function QuestionCard({ q, index }: { q: QuestionDetailQuestion; index: number }) {
  const isChoice = q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE';
  const isText = q.type === 'TEXT';

  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: 12,
        padding: '20px 24px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        border: '1px solid #f1f5f9',
      }}
    >
      {/* Question header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        {/* Blue circle number */}
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: '#2563eb',
            color: '#fff',
            fontSize: '0.85rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: 2,
          }}
        >
          {index + 1}
        </div>

        {/* Question text + badge */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <h4
              style={{
                margin: 0,
                fontSize: '0.95rem',
                color: '#0f172a',
                fontWeight: 600,
                lineHeight: 1.4,
              }}
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(q.questionText),
              }}
            />
            {/* Score badge */}
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 500 }}>
                ຕອບ / ຂ້າມ
              </div>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#2563eb',
                }}
              >
                {q.totalAnswered} / {q.skipped}
              </div>
            </div>
          </div>

          {/* Question type description */}
          <div
            style={{
              fontSize: '0.78rem',
              color: '#64748b',
              marginTop: 6,
              fontWeight: 500,
            }}
          >
            {getQuestionTypeLabel(q.type)}
          </div>
        </div>
      </div>

      {/* Answers / Options */}
      {isChoice && q.options && q.options.length > 0 && (
        <div style={{ marginTop: 16, paddingLeft: 46 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {q.options.map((opt) => (
              <div
                key={opt.optionId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span
                  style={{
                    flex: 1,
                    fontSize: '0.85rem',
                    color: '#334155',
                    fontWeight: 500,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(opt.text),
                  }}
                />
                <div style={{ flex: 1, maxWidth: 220 }}>
                  <ProgressBar
                    value={opt.percentage}
                    showValue={false}
                    style={{
                      height: 10,
                      background: '#e2e8f0',
                      borderRadius: 999,
                    }}
                    color="#2563eb"
                  />
                </div>
                <span
                  style={{
                    width: 90,
                    textAlign: 'right',
                    fontSize: '0.8rem',
                    color: '#64748b',
                    fontWeight: 500,
                    flexShrink: 0,
                  }}
                >
                  {opt.count} ({opt.percentage.toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isText && (
        <div style={{ marginTop: 14, paddingLeft: 46 }}>
          <div
            style={{
              background: '#f8fafc',
              borderRadius: 8,
              padding: '12px 16px',
              fontSize: '0.85rem',
              color: '#64748b',
              border: '1px solid #e2e8f0',
            }}
          >
            ຄຳຕອບແບບຂໍ້ຄວາມ — {q.totalAnswered} ຄຳຕອບ
          </div>
        </div>
      )}
    </div>
  );
}

export const QuestionDetailReport: React.FC<Props> = ({ data, loading }) => {
  if (loading) {
    return (
      <div
        style={{
          background: '#f8fafc',
          borderRadius: 16,
          padding: 24,
          minHeight: 360,
        }}
      >
        <div className="ds-skeleton-shimmer" style={{ height: 320, width: '100%', borderRadius: 12 }} />
      </div>
    );
  }

  const sections = data?.sections ?? [];
  const hasData = sections.length > 0 && sections.some((s) => s.questions.length > 0);

  if (!hasData) {
    return (
      <div
        style={{
          background: '#f8fafc',
          borderRadius: 16,
          padding: 24,
        }}
      >
        <ZeroState message="ບໍ່ມີຂໍ້ມູນໃນຊ່ວງເວລານີ້ ກະລຸນາເລືອກແບບສຳຫຼວດ ແລ້ວລອງໃໝ່." />
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
        background: '#f8fafc',
        borderRadius: 16,
        padding: '24px 28px',
      }}
    >
      {sections.map((section) => {
        const sectionTotal = section.questions.reduce(
          (sum, q) => sum + q.totalAnswered,
          0
        );
        const sectionQuestions = section.questions.length;

        return (
          <div key={section.sectionId} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Section header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                paddingLeft: 12,
                borderLeft: '4px solid #2563eb',
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: '#0f172a',
                    lineHeight: 1.3,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(section.sectionTitle),
                  }}
                />
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: '#64748b',
                    marginTop: 4,
                    fontWeight: 500,
                  }}
                >
                  {sectionQuestions} ຄຳຖາມ
                </div>
              </div>

              {/* Section score badge */}
              <div
                style={{
                  background: '#eff6ff',
                  borderRadius: 999,
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2563eb' }}>
                  {sectionTotal}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 500 }}>
                  ຄຳຕອບ
                </span>
              </div>
            </div>

            {/* Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {section.questions.map((q, idx) => (
                <QuestionCard key={q.questionId} q={q} index={idx} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

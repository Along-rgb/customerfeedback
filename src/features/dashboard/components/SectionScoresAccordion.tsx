'use client';

import React, { useState, useEffect } from 'react';
import { Accordion, AccordionTab } from 'primereact/accordion';
import { Dropdown } from 'primereact/dropdown';
import type { SectionScoresResponse, FilterOptionItem } from '@/features/dashboard/types';
import { ZeroState } from './ZeroState';

interface SectionScoresAccordionProps {
  data: SectionScoresResponse | null;
  loading?: boolean;
  compareProvinceId: string | null;
  onCompareProvinceChange: (id: string | null) => void;
  provinceOptions: FilterOptionItem[];
  allowCompare?: boolean;
}

function StarDisplay({ rating }: { rating: number | null | undefined }) {
  const safe = typeof rating === 'number' && !isNaN(rating) ? rating : 0;
  return (
    <div className="flex align-items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <i
          key={s}
          className="pi pi-star-fill"
          style={{
            fontSize: '0.75rem',
            color: s <= Math.round(safe) ? '#f59e0b' : '#e5e7eb',
          }}
        />
      ))}
      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#191c1e', marginLeft: 4 }}>
        {safe.toFixed(2)}
      </span>
    </div>
  );
}

function DualBar({ primary, comparison }: { primary: number; comparison?: number | null }) {
  const max = Math.max(primary, comparison ?? 0, 5);
  const primaryPct = (primary / max) * 100;
  const comparePct = comparison !== null && comparison !== undefined ? (comparison / max) * 100 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      <div className="flex align-items-center gap-2" style={{ fontSize: '0.8rem' }}>
        <div style={{ width: 10, height: 10, borderRadius: 2, background: '#004F9F', flexShrink: 0 }} />
        <span style={{ color: '#42474f', fontWeight: 600 }}>{primary.toFixed(2)}</span>
        <span style={{ color: '#727780' }}>(ຫຼັກ)</span>
      </div>
      <div style={{ width: '100%', height: 8, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}>
        <div
          style={{
            width: `${primaryPct}%`,
            height: '100%',
            background: '#004F9F',
            borderRadius: 4,
            transition: 'width 0.5s ease',
          }}
        />
      </div>

      {comparison !== null && comparison !== undefined && (
        <>
          <div className="flex align-items-center gap-2" style={{ fontSize: '0.8rem', marginTop: 2 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: '#475569', flexShrink: 0 }} />
            <span style={{ color: '#42474f', fontWeight: 600 }}>{comparison.toFixed(2)}</span>
            <span style={{ color: '#727780' }}>(ທຽບເທົ່າ)</span>
          </div>
          <div style={{ width: '100%', height: 8, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}>
            <div
              style={{
                width: `${comparePct}%`,
                height: '100%',
                background: '#475569',
                borderRadius: 4,
                transition: 'width 0.5s ease',
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}

export const SectionScoresAccordion: React.FC<SectionScoresAccordionProps> = ({
  data,
  loading,
  compareProvinceId,
  onCompareProvinceChange,
  provinceOptions,
  allowCompare = true,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | number[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const useHorizontal = (data?.sections?.length ?? 0) >= 7;

  useEffect(() => {
    if (useHorizontal && !activeSectionId && data?.sections?.length) {
      setActiveSectionId(data.sections[0].id);
    }
  }, [useHorizontal, activeSectionId, data]);

  const activeSection = data?.sections?.find((s) => s.id === activeSectionId);

  if (loading) {
    return (
      <div className="card-surface" style={{ minHeight: 200 }}>
        <div className="ds-skeleton-shimmer" style={{ height: 160, width: '100%', borderRadius: 8 }} />
      </div>
    );
  }

  if (!data?.sections?.length) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ຄະແນນຕາມພາກ ແລະ ຄຳຖາມ</h3>
        </div>
        <ZeroState />
      </div>
    );
  }

  const provinceSelectOptions = [
    { label: 'ບໍ່ມີການທຽບເທົ່າ', value: '' },
    ...(provinceOptions ?? []).map((p) => ({ label: p.name, value: p.id })),
  ];

  return (
    <div className="card-surface">
      <div className="card-header flex-wrap gap-2">
        <h3 className="card-title">ຄະແນນຕາມພາກ ແລະ ຄຳຖາມ</h3>
        {allowCompare && (
          <div style={{ minWidth: 220 }}>
            <Dropdown
              value={compareProvinceId ?? ''}
              options={provinceSelectOptions}
              onChange={(e) => onCompareProvinceChange(String(e.value || '') || null)}
              placeholder="ທຽບເທົ່າກັບແຂວງ..."
              className="w-full"
            />
          </div>
        )}
      </div>

      {useHorizontal ? (
        <>
          <div style={{ overflowX: 'auto', paddingBottom: 8, marginTop: 8 }}>
            <div style={{ display: 'flex', gap: 12, minWidth: 'max-content' }}>
              {data.sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSectionId(section.id)}
                  style={{
                    flex: '0 0 auto',
                    width: 240,
                    padding: '12px 16px',
                    borderRadius: 10,
                    border: activeSectionId === section.id ? '2px solid #2563eb' : '1px solid #e5e7eb',
                    background: activeSectionId === section.id ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#191c1e', fontSize: '0.9rem', lineHeight: 1.4 }}>
                    {section.title}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: '0.75rem', color: '#727780', flexShrink: 0 }}>
                      {section.questionCount} ຄຳຖາມ
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {section.compareRating !== undefined && section.compareRating !== null ? (
                        <DualBar primary={section.score} comparison={section.compareRating} />
                      ) : (
                        <StarDisplay rating={section.score} />
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
          {activeSection && (
            <div className="flex flex-column gap-3" style={{ padding: '0.25rem 0' }}>
              {activeSection.questions.map((q) => (
                <div
                  key={q.id}
                  className="flex align-items-center justify-content-between flex-wrap gap-2"
                  style={{
                    padding: '0.75rem 1rem',
                    background: '#f9fafb',
                    borderRadius: 8,
                  }}
                >
                  <span style={{ fontSize: '0.9rem', color: '#374151', flex: 1 }}>{q.text}</span>
                  <div style={{ minWidth: 160 }}>
                    {q.compareRating !== undefined && q.compareRating !== null ? (
                      <DualBar primary={q.averageRating} comparison={q.compareRating} />
                    ) : (
                      <StarDisplay rating={q.averageRating} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <Accordion activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          {data.sections.map((section, idx) => (
            <AccordionTab
              key={`section-${section.id}-${idx}`}
              header={
                <div className="flex align-items-center justify-content-between w-full pr-2">
                  <span style={{ fontWeight: 700, color: '#191c1e' }}>{section.title}</span>
                  <div className="flex align-items-center gap-2">
                    <span style={{ fontSize: '0.75rem', color: '#727780' }}>
                      {section.questionCount} ຄຳຖາມ
                    </span>
                    {section.compareRating !== undefined && section.compareRating !== null ? (
                      <DualBar primary={section.score} comparison={section.compareRating} />
                    ) : (
                      <StarDisplay rating={section.score} />
                    )}
                  </div>
                </div>
              }
            >
              <div className="flex flex-column gap-3" style={{ padding: '0.25rem 0' }}>
                {section.questions.map((q) => (
                  <div
                    key={q.id}
                    className="flex align-items-center justify-content-between flex-wrap gap-2"
                    style={{
                      padding: '0.75rem 1rem',
                      background: '#f9fafb',
                      borderRadius: 8,
                    }}
                  >
                    <span style={{ fontSize: '0.9rem', color: '#374151', flex: 1 }}>{q.text}</span>
                    <div style={{ minWidth: 160 }}>
                      {q.compareRating !== undefined && q.compareRating !== null ? (
                        <DualBar primary={q.averageRating} comparison={q.compareRating} />
                      ) : (
                        <StarDisplay rating={q.averageRating} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </AccordionTab>
          ))}
        </Accordion>
      )}
    </div>
  );
};

'use client';

import React, { useMemo, useState } from 'react';
import { Paginator } from 'primereact/paginator';
import type { GeographicHeatmapResponse } from '@/features/dashboard/types';
import { ZeroState } from './ZeroState';

type HeatmapLevel = 'region' | 'province' | 'district';

interface GeographicHeatmapProps {
  data: GeographicHeatmapResponse | null;
  loading?: boolean;
  level: HeatmapLevel;
  onLevelChange: (level: HeatmapLevel) => void;
  availableLevels?: HeatmapLevel[];
}

function intensityToColor(normalizedIntensity: number): string {
  let tVal = typeof normalizedIntensity === 'number' && !isNaN(normalizedIntensity) ? normalizedIntensity : 0;
  tVal = Math.max(0, Math.min(1, tVal));
  if (tVal <= 0) return '#E2E8F0';
  // Crimson Red (low) -> Pastel Yellow (mid) -> Rich Emerald Green (high)
  if (tVal < 0.5) {
    const t = tVal * 2;
    const r = Math.round(220 + (253 - 220) * t);
    const g = Math.round(38 + (224 - 38) * t);
    const b = Math.round(38 + (71 - 38) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }
  const t = (tVal - 0.5) * 2;
  const r = Math.round(253 + (16 - 253) * t);
  const g = Math.round(224 + (185 - 224) * t);
  const b = Math.round(71 + (52 - 71) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export const GeographicHeatmap: React.FC<GeographicHeatmapProps> = ({
  data,
  loading,
  level,
  onLevelChange,
  availableLevels = ['region', 'province', 'district'],
}) => {
  const [hovered, setHovered] = useState<{ name: string; totalResponses: number; averageRating: number | null } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [first, setFirst] = useState(0);
  const pageSize = 10;

  const items = data?.items ?? [];

  const paginatedItems = useMemo(() => items.slice(first, first + pageSize), [items, first]);
  const totalRecords = items.length;

  const gridCols = useMemo(() => {
    if (paginatedItems.length <= 6) return 3;
    if (paginatedItems.length <= 12) return 4;
    if (paginatedItems.length <= 20) return 5;
    return 6;
  }, [paginatedItems.length]);

  const handleMouseMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = (e.target as SVGElement).closest('svg')?.getBoundingClientRect();
    if (rect) {
      setMousePos({ x: e.clientX - rect.left + 12, y: e.clientY - rect.top + 12 });
    }
  };

  const onPageChange = (e: { first: number; rows: number }) => {
    setFirst(e.first);
  };

  if (loading) {
    return (
      <div className="card-surface" style={{ minHeight: 320 }}>
        <div className="ds-skeleton-shimmer" style={{ height: 280, width: '100%', borderRadius: 8 }} />
      </div>
    );
  }

  if (!data || items.length === 0) {
    return (
      <div className="card-surface">
        <div className="card-header">
          <h3 className="card-title">ແຜນທີ່ຄວາມພຶງພໍໃຈຕາມພື້ນທີ່</h3>
        </div>
        <ZeroState />
      </div>
    );
  }

  const cellW = 100 / gridCols;
  const cellH = 28;
  const gridRows = Math.ceil(paginatedItems.length / gridCols);
  const svgHeight = gridRows * (cellH + 4) + 16;

  return (
    <div
      className="card-surface"
      style={{ position: 'relative', minHeight: 320 }}
    >
      <div className="card-header">
        <h3 className="card-title">ແຜນທີ່ຄວາມພຶງພໍໃຈຕາມພື້ນທີ່</h3>
        <div className="flex gap-1">
          {availableLevels.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                onLevelChange(l);
                setFirst(0);
              }}
              className={`heatmap-toggle-btn${level === l ? ' heatmap-toggle-btn--active' : ''}`}
            >
              {l === 'region' ? 'ພາກ' : l === 'province' ? 'ແຂວງ' : 'ເມືອງ'}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 100 ${svgHeight}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {paginatedItems.map((item, i) => {
          const col = i % gridCols;
          const row = Math.floor(i / gridCols);
          const x = col * cellW + 0.5;
          const y = row * (cellH + 4) + 8;
          const fill = intensityToColor(item.normalizedIntensity);

          return (
            <g key={item.id}>
              <rect
                x={x}
                y={y}
                width={cellW - 1}
                height={cellH}
                rx={4}
                ry={4}
                fill={fill}
                stroke="#ffffff"
                strokeWidth={0.5}
                style={{ cursor: 'pointer', transition: 'opacity 0.2s ease' }}
                onMouseEnter={() =>
                  setHovered({
                    name: item.name,
                    totalResponses: item.totalResponses,
                    averageRating: item.averageRating,
                  })
                }
                onMouseLeave={() => setHovered(null)}
                onMouseMove={handleMouseMove}
              />
              <text
                x={x + cellW / 2}
                y={y + cellH / 2 + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                className="heatmap-cell-text"
                style={{
                  fontSize: item.name.length > 12 ? '2.5px' : '3px',
                  fill: item.normalizedIntensity > 0.6 ? '#ffffff' : '#1f2937',
                  pointerEvents: 'none',
                }}
              >
                {item.name}
              </text>
            </g>
          );
        })}
      </svg>

      {totalRecords > pageSize && (
        <div className="survey-paginator-wrapper" style={{ marginTop: '1rem' }}>
          <Paginator
            first={first}
            rows={pageSize}
            totalRecords={totalRecords}
            onPageChange={onPageChange}
            template="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
          />
        </div>
      )}

      {hovered && (
        <div
          style={{
            position: 'absolute',
            left: mousePos.x,
            top: mousePos.y,
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            padding: '0.5rem 0.75rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            pointerEvents: 'none',
            zIndex: 50,
            minWidth: 140,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#191c1e', marginBottom: 4 }}>
            {hovered.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#727780' }}>
            ຄຳຕອບ: {hovered.totalResponses.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.8rem', color: '#727780' }}>
            ຄະແນນສະເລ່ຍ: {hovered.averageRating !== null ? hovered.averageRating.toFixed(2) : 'N/A'}
          </div>
        </div>
      )}
    </div>
  );
};

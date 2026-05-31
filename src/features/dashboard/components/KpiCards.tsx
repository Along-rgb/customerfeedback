'use client';

import React from 'react';
import type { KpiResponse } from '@/features/dashboard/types';

interface KpiCardsProps {
  data: KpiResponse | null;
  loading?: boolean;
}

function DeltaBadge({ value, isPercent }: { value: number | null; isPercent?: boolean }) {
  if (value === null || value === undefined) return null;
  const positive = value >= 0;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        background: positive ? '#e6f4f1' : '#fef2f2',
        color: positive ? '#00544d' : '#991b1b',
        fontSize: '0.8rem',
        fontWeight: 700,
        padding: '2px 8px',
        borderRadius: 999,
        marginLeft: 8,
      }}
    >
      <i className={`pi ${positive ? 'pi-arrow-up' : 'pi-arrow-down'}`} style={{ fontSize: '0.65rem' }} />
      {isPercent ? `${value > 0 ? '+' : ''}${value.toFixed(1)}%` : `${value > 0 ? '+' : ''}${value.toFixed(2)}`}
    </span>
  );
}

export const KpiCards: React.FC<KpiCardsProps> = ({ data, loading }) => {
  const cards = [
    {
      label: 'ຄຳຕອບທັງໝົດ',
      value: data?.totalResponses ?? 0,
      display: (v: number) => v.toLocaleString(),
      delta: data?.totalResponsesDelta ?? null,
      deltaPercent: true,
      icon: 'pi pi-users',
      iconBg: '#d2e4ff',
      iconColor: '#00355f',
    },
    {
      label: 'ຄະແນນສະເລ່ຍ',
      value: data?.averageRating ?? 0,
      display: (v: number) => `${v.toFixed(2)} / 5.00`,
      delta: data?.averageRatingDelta ?? null,
      deltaPercent: false,
      icon: 'pi pi-star-fill',
      iconBg: '#fff7d2',
      iconColor: '#8a6d00',
    },
    {
      label: 'ຄຳຕອບມື້ນີ້',
      value: data?.responseToday ?? 0,
      display: (v: number) => v.toLocaleString(),
      delta: null,
      deltaPercent: false,
      icon: 'pi pi-clock',
      iconBg: '#d4f8d4',
      iconColor: '#0a5c0a',
      pulse: true,
    },
    {
      label: 'ຄວາມຄຸ້ມຄອວງພື້ນທີ່',
      value: data?.coverageByProvince?.percentage ?? 0,
      display: (v: number) => `${Math.round(v)}%`,
      delta: null,
      deltaPercent: false,
      icon: 'pi pi-map',
      iconBg: '#e8d2ff',
      iconColor: '#5a0099',
      coverageByProvince: data?.coverageByProvince,
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="card-surface ds-stats-card"
          style={{
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            cursor: 'default',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
          }}
        >
          {loading ? (
            <div className="ds-skeleton-shimmer" style={{ height: 80, width: '100%' }} />
          ) : (
            <>
              <div className="flex align-items-center justify-content-between" style={{ marginBottom: '0.75rem' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: '#727780',
                  }}
                >
                  {card.label}
                </span>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: card.iconBg,
                    color: card.iconColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                  }}
                >
                  <i className={card.icon} />
                </div>
              </div>

              <div className="flex align-items-center" style={{ flexWrap: 'wrap' }}>
                <span className="ds-stats-number" style={{ fontSize: '1.85rem' }}>
                  {card.display(card.value as number)}
                </span>
                {card.delta !== null && card.delta !== undefined && (
                  <DeltaBadge value={card.delta} isPercent={card.deltaPercent} />
                )}
                {card.pulse && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: '#22c55e',
                      marginLeft: 10,
                      boxShadow: '0 0 0 0 rgba(34,197,94,0.7)',
                      animation: 'pulse-glow 2s infinite',
                    }}
                  />
                )}
              </div>

              {'coverageByProvince' in card && card.coverageByProvince && (
                <div className="flex align-items-center gap-3" style={{ marginTop: '0.5rem' }}>
                  <svg width="48" height="48" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="5"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      fill="none"
                      stroke="url(#edlGradient)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 18}`}
                      strokeDashoffset={`${2 * Math.PI * 18 * (1 - Math.min(100, Math.max(0, card.coverageByProvince.percentage)) / 100)}`}
                      transform="rotate(-90 24 24)"
                      style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                    />
                    <defs>
                      <linearGradient id="edlGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#0A2540" />
                        <stop offset="100%" stopColor="#004F9F" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="flex flex-column">
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#00355f' }}>
                      {Math.round(card.coverageByProvince.percentage)}%
                    </span>
                    <span style={{ fontSize: '0.7rem', color: '#727780' }}>
                      {card.coverageByProvince.covered} / {card.coverageByProvince.total}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
};

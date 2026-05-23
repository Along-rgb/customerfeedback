import type { QuestionStats } from '@/modules/analytics/utils/aggregate';
import { lo } from '@/lib/i18n/lo';

export function QuestionStatsCard({ stat }: { stat: QuestionStats }) {
  const max = stat.distribution?.reduce((m, d) => Math.max(m, d.count), 0) ?? 0;

  return (
    <div className="card-surface mb-3">
      <div className="flex justify-content-between align-items-baseline mb-2">
        <h4 style={{ margin: 0 }}>{stat.question.title || '(ບໍ່ມີຫົວຂໍ້)'}</h4>
        <small style={{ color: 'var(--color-muted)' }}>
          {stat.totalAnswered} {lo.analytics.totalResponses}
        </small>
      </div>

      {stat.distribution && stat.distribution.length > 0 && (
        <div className="flex flex-column gap-2">
          {stat.distribution.map((d) => (
            <div key={d.label}>
              <div className="flex justify-content-between" style={{ fontSize: '0.9rem' }}>
                <span>{d.label}</span>
                <span>{d.count}</span>
              </div>
              <div style={{ background: '#eef2ff', borderRadius: 4, height: 8 }}>
                <div
                  style={{
                    width: max === 0 ? '0%' : `${(d.count / max) * 100}%`,
                    background: 'var(--color-primary)',
                    height: '100%',
                    borderRadius: 4,
                    transition: 'width 0.3s',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {stat.textAnswers && (
        <div className="flex flex-column gap-2">
          {stat.textAnswers.length === 0 && <em style={{ color: 'var(--color-muted)' }}>{lo.analytics.noData}</em>}
          {stat.textAnswers.slice(0, 10).map((t, i) => (
            <div key={i} style={{ padding: '0.5rem 0.75rem', background: '#f9fafb', borderRadius: 6 }}>
              {t}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

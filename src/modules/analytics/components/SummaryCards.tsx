import type { QuestionStats } from '@/modules/analytics/utils/aggregate';
import { lo } from '@/lib/i18n/lo';

interface Props {
  totalResponses: number;
  stats: QuestionStats[];
}

export function SummaryCards({ totalResponses, stats }: Props) {
  return (
    <div className="grid mb-3">
      <div className="col-12 md:col-4">
        <div className="card-surface">
          <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>{lo.analytics.totalResponses}</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>{totalResponses}</div>
        </div>
      </div>
      <div className="col-12 md:col-4">
        <div className="card-surface">
          <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ຈຳນວນຄຳຖາມ</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>{stats.length}</div>
        </div>
      </div>
      <div className="col-12 md:col-4">
        <div className="card-surface">
          <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ອັດຕາການຕອບ</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
            {stats.length === 0 || totalResponses === 0
              ? '—'
              : `${Math.round(
                  (stats.reduce((acc, s) => acc + s.totalAnswered, 0) / (stats.length * totalResponses)) * 100,
                )}%`}
          </div>
        </div>
      </div>
    </div>
  );
}

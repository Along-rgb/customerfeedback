import { notFound } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { formsService } from '@/services/forms.service';
import { responsesService } from '@/services/responses.service';
import { aggregate } from '@/modules/analytics/utils/aggregate';
import { SummaryCards } from '@/modules/analytics/components/SummaryCards';
import { QuestionStatsCard } from '@/modules/analytics/components/QuestionStatsCard';

export const dynamic = 'force-dynamic';

interface Props { params: Promise<{ formId: string }> }

export default async function ResponsesPage({ params }: Props) {
  const { formId } = await params;
  const form = formsService.get(formId);
  if (!form) notFound();
  const responses = responsesService.listByForm(formId);
  const stats = aggregate(form, responses);

  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main">
        <h1>{form.meta.title}</h1>
        <p style={{ color: 'var(--color-muted)' }}>ການວິເຄາະຄຳຕອບ</p>

        <SummaryCards totalResponses={responses.length} stats={stats} />

        {stats.map((s) => (
          <QuestionStatsCard key={s.question.id} stat={s} />
        ))}
      </main>
    </div>
  );
}

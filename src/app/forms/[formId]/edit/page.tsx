import { notFound } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { BuilderCanvas } from '@/modules/form-builder/components/BuilderCanvas';
import { formsService } from '@/services/forms.service';

export const dynamic = 'force-dynamic';

interface Props { params: Promise<{ formId: string }> }

export default async function EditFormPage({ params }: Props) {
  const { formId } = await params;
  const form = formsService.get(formId);
  if (!form) notFound();

  return (
    <div className="builder-bg">
      <Topbar />
      <main style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        <BuilderCanvas initial={form} />
      </main>
    </div>
  );
}

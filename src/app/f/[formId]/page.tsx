import { notFound } from 'next/navigation';
import { formsService } from '@/services/forms.service';
import { ResponderShell } from '@/modules/form-responder/components/ResponderShell';

export const dynamic = 'force-dynamic';

interface Props { params: Promise<{ formId: string }> }

export default async function PublicFormPage({ params }: Props) {
  const { formId } = await params;
  const form = formsService.get(formId);
  if (!form) notFound();
  return <ResponderShell form={form} />;
}

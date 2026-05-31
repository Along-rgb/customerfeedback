import { PublicSurveyPage } from '@/features/form-responder/components/PublicSurveyPage';

export const dynamic = 'force-dynamic';

interface Props { params: Promise<{ formId: string }> }

export default async function PublicFormRoute({ params }: Props) {
  const { formId } = await params;
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#d0ebff' }}>
      <PublicSurveyPage surveyId={formId} />
    </div>
  );
}

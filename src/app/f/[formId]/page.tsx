import { PublicSurveyPage } from '@/modules/form-responder/components/PublicSurveyPage';

export const dynamic = 'force-dynamic';

interface Props { params: Promise<{ formId: string }> }

export default async function PublicFormRoute({ params }: Props) {
  const { formId } = await params;
  return <PublicSurveyPage surveyId={formId} />;
}

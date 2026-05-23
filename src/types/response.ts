export interface AnswerValue {
  questionId: string;
  value: string | string[] | number | null;
}

export interface FormResponse {
  id: string;
  formId: string;
  formVersion: number;
  submittedAt: string;
  answers: AnswerValue[];
}

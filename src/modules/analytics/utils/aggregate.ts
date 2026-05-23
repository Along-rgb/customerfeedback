import type { FormDefinition, Question } from '@/types/form';
import type { FormResponse } from '@/types/response';

export interface QuestionStats {
  question: Question;
  totalAnswered: number;
  distribution?: { label: string; count: number }[];
  textAnswers?: string[];
}

export function aggregate(form: FormDefinition, responses: FormResponse[]): QuestionStats[] {
  return form.questions.map((q) => {
    const answers = responses
      .map((r) => r.answers.find((a) => a.questionId === q.id)?.value)
      .filter((v) => v !== null && v !== undefined && v !== '');

    const totalAnswered = answers.length;

    if (q.type === 'multiple_choice' || q.type === 'dropdown') {
      const counts = new Map<string, number>();
      for (const v of answers) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1);
      return {
        question: q,
        totalAnswered,
        distribution: q.options.map((o) => ({ label: o.label, count: counts.get(o.value) ?? 0 })),
      };
    }
    if (q.type === 'checkbox') {
      const counts = new Map<string, number>();
      for (const v of answers) {
        const arr = Array.isArray(v) ? v : [];
        for (const x of arr) counts.set(String(x), (counts.get(String(x)) ?? 0) + 1);
      }
      return {
        question: q,
        totalAnswered,
        distribution: q.options.map((o) => ({ label: o.label, count: counts.get(o.value) ?? 0 })),
      };
    }
    if (q.type === 'linear_scale') {
      const counts = new Map<number, number>();
      for (let i = q.min; i <= q.max; i++) counts.set(i, 0);
      for (const v of answers) counts.set(Number(v), (counts.get(Number(v)) ?? 0) + 1);
      return {
        question: q,
        totalAnswered,
        distribution: Array.from(counts.entries()).map(([k, c]) => ({ label: String(k), count: c })),
      };
    }

    return { question: q, totalAnswered, textAnswers: answers.map(String) };
  });
}

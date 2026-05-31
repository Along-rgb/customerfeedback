'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getAuthToken } from '@/lib/auth';
import type { Survey, SurveyQuestion, QuestionOption } from '@/types/v1';
import type { FormDefinition, Question, Section, Option } from '@/types/form';

function mapV1QuestionToForm(q: SurveyQuestion): Question {
  const base = {
    id: q.id,
    title: q.text,
    required: q.isRequired,
  };

  const mapOptions = (opts?: QuestionOption[]): Option[] | undefined =>
    opts?.map((o) => ({ id: o.id, label: o.text, value: o.value }));

  switch (q.type) {
    case 'TEXT':
      return { ...base, type: 'long_text' as const };
    case 'RATING':
      return { ...base, type: 'linear_scale' as const, min: 1, max: 5 };
    case 'SINGLE_CHOICE': {
      const options = mapOptions(q.options) ?? [{ id: 'opt_1', label: 'ຕົວເລືອກ 1', value: 'opt_1' }];
      return { ...base, type: 'multiple_choice' as const, options };
    }
    case 'MULTIPLE_CHOICE': {
      const options = mapOptions(q.options) ?? [{ id: 'opt_1', label: 'ຕົວເລືອກ 1', value: 'opt_1' }];
      return { ...base, type: 'checkbox' as const, options };
    }
    default:
      return { ...base, type: 'long_text' as const };
  }
}

function mapV1SurveyToFormDefinition(survey: Survey): FormDefinition {
  const questions: Question[] = [];
  const sections: Section[] = [];

  for (const sec of survey.sections ?? []) {
    const questionIds: string[] = [];
    for (const q of sec.questions ?? []) {
      const formQ = mapV1QuestionToForm(q);
      questions.push(formQ);
      questionIds.push(formQ.id);
    }
    sections.push({
      id: sec.id,
      title: sec.title,
      description: sec.description,
      questionIds,
      collapsed: false,
    });
  }

  return {
    meta: {
      id: survey.id,
      title: survey.title,
      description: survey.description ?? '',
      version: 0,
      isPublished: survey.isActive,
      createdAt: survey.createdAt,
      updatedAt: survey.updatedAt,
    },
    questions,
    sections,
  };
}

export function useEditForm() {
  const params = useParams();
  const formId = params?.formId as string;
  const [initial, setInitial] = useState<FormDefinition | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!formId) return;
    let active = true;

    const load = async () => {
      try {
        const token = getAuthToken();
        const res = await fetch(`/api/proxy/surveys/${formId}`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!active) return;
        if (!res.ok) {
          setInitial(undefined);
          return;
        }
        const survey = (await res.json()) as Survey;
        setInitial(mapV1SurveyToFormDefinition(survey));
      } catch {
        setInitial(undefined);
      } finally {
        setLoading(false);
      }
    };

    void load();
    return () => { active = false; };
  }, [formId]);

  return {
    formId,
    initial,
    loading,
  };
}

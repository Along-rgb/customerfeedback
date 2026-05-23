'use client';

import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';
import { QuestionRenderer } from './QuestionRenderer';
import { useToast } from '@/lib/toast/toast-context';
import { lo } from '@/lib/i18n/lo';
import type { FormDefinition, Question } from '@/types/form';

export function ResponderShell({ form }: { form: FormDefinition }) {
  const router = useRouter();
  const toast = useToast();
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const { control, handleSubmit, formState, trigger, reset } = useForm<Record<string, unknown>>({
    defaultValues: {},
    mode: 'onSubmit',
  });

  const sections = useMemo(() => {
    if (form.sections.length === 0) {
      return [
        {
          id: 'all',
          title: '',
          description: '',
          questionIds: form.questions.map((q) => q.id),
        },
      ];
    }

    return form.sections;
  }, [form.questions, form.sections]);

  const currentSection = sections[currentSectionIndex] ?? sections[0];
  const questionsInSection = useMemo(
    () =>
      currentSection.questionIds
        .map((id) => form.questions.find((q) => q.id === id))
        .filter((q): q is Question => Boolean(q)),
    [currentSection.questionIds, form.questions]
  );

  const currentQuestionIds = questionsInSection.map((q) => q.id);
  const totalSections = sections.length;
  const isLastSection = currentSectionIndex === totalSections - 1;

  const onSubmit = handleSubmit(async (values) => {
    const answers = form.questions.map((q) => ({
      questionId: q.id,
      value: (values[q.id] ?? null) as string | string[] | number | null,
    }));

    const res = await fetch('/api/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ formId: form.meta.id, formVersion: form.meta.version, answers }),
    });

    if (res.ok) {
      router.push(`/f/${form.meta.id}/thanks`);
    } else {
      toast?.show({ severity: 'error', summary: 'ສົ່ງຄຳຕອບບໍ່ສຳເລັດ' });
    }
  });

  const goNext = async () => {
    const valid = await trigger(currentQuestionIds);
    if (!valid) {
      toast?.show({ severity: 'warn', summary: 'ກະລຸນາຕອບຄໍາຖາມໃນໜ້ານີ້ກ່ອນ' });
      return;
    }
    setCurrentSectionIndex((prev) => Math.min(prev + 1, totalSections - 1));
  };

  const goBack = () => {
    setCurrentSectionIndex((prev) => Math.max(prev - 1, 0));
  };

  const doReset = () => {
    reset({}, { keepDefaultValues: false });
    setCurrentSectionIndex(0);
  };

  return (
    <div className="app-main" style={{ maxWidth: 760 }}>
      <div className="card-surface mb-3" style={{ borderTop: '6px solid var(--color-primary)' }}>
        <h1 style={{ marginTop: 0 }}>{form.meta.title}</h1>
        {form.meta.description && <p style={{ color: 'var(--color-muted)' }}>{form.meta.description}</p>}
      </div>

      <div className="card-surface mb-3">
        <div className="flex align-items-center justify-content-between" style={{ marginBottom: 12 }}>
          <div>
            <strong>ໜ້າ {currentSectionIndex + 1} ຈາກ {totalSections}</strong>
          </div>
          <div style={{ color: 'var(--color-muted)', fontSize: '0.95rem' }}>
            {currentSection.title || `ພາກສ່ວນ ${currentSectionIndex + 1}`}
          </div>
        </div>
        <div style={{ height: 8, borderRadius: 999, background: 'rgba(0,0,0,0.08)' }}>
          <div
            style={{
              width: `${((currentSectionIndex + 1) / totalSections) * 100}%`,
              height: '100%',
              borderRadius: 999,
              background: 'var(--color-primary)',
            }}
          />
        </div>
        {currentSection.description && (
          <p style={{ color: 'var(--color-muted)', marginTop: 12 }}>{currentSection.description}</p>
        )}
      </div>

      <form onSubmit={onSubmit}>
        {questionsInSection.length === 0 ? (
          <div className="card-surface text-center" style={{ color: 'var(--color-muted)' }}>
            <p>ບໍ່ມີຄຳຖາມໃນພາກສ່ວນນີ້</p>
          </div>
        ) : (
          questionsInSection.map((q) => <QuestionRenderer key={q.id} question={q} control={control} />)
        )}

        <div className="flex align-items-center justify-content-between gap-2 mt-4">
          <div className="flex gap-2">
            {currentSectionIndex > 0 && (
              <Button label="ຍ້ອນກັບ" icon="pi pi-angle-left" outlined onClick={goBack} />
            )}
            {!isLastSection && (
              <Button label="ຕໍ່ໄປ" icon="pi pi-angle-right" onClick={goNext} />
            )}
            {isLastSection && (
              <Button type="submit" label={lo.responder.submit} icon="pi pi-send" loading={formState.isSubmitting} />
            )}
          </div>

          <Button label="ລ້າງແບບຟອມ" icon="pi pi-refresh" type="button" outlined onClick={doReset} />
        </div>
      </form>
    </div>
  );
}

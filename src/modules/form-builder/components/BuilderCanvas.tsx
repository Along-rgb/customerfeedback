'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { useRouter } from 'next/navigation';
import { useBuilderStore } from '@/modules/form-builder/store/builderStore';
import { SectionCard } from './SectionCard';
import { BuilderSidebar } from './BuilderSidebar';
import { FieldTypePicker } from './FieldTypePicker';
import { useToast } from '@/lib/toast/toast-context';
import { lo } from '@/lib/i18n/lo';
import { getAuthUser } from '@/lib/auth';
import type { FormDefinition, QuestionType } from '@/types/form';

type V1SurveyQuestionType = 'TEXT' | 'RATING' | 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';

interface V1SurveyOption {
  text: string;
  value: string;
  order: number;
}

interface V1SurveyQuestion {
  text: string;
  type: V1SurveyQuestionType;
  isRequired?: boolean;
  order: number;
  options?: V1SurveyOption[];
}

interface V1SurveySection {
  title: string;
  description?: string;
  order: number;
  questions: V1SurveyQuestion[];
}

interface V1SurveyPayload {
  title: string;
  description?: string;
  isActive: boolean;
  sections: V1SurveySection[];
}

const mapQuestionType = (type: QuestionType): V1SurveyQuestionType => {
  switch (type) {
    case 'short_text':
    case 'long_text':
    case 'date':
    case 'file':
    case 'image':
      return 'TEXT';
    case 'linear_scale':
      return 'RATING';
    case 'multiple_choice':
    case 'dropdown':
      return 'SINGLE_CHOICE';
    case 'checkbox':
      return 'MULTIPLE_CHOICE';
    default:
      return 'TEXT';
  }
};

const buildSurveyPayload = (form: FormDefinition): V1SurveyPayload => {
  const sections = form.sections
    .map((section, sectionIndex) => {
      const questions = section.questionIds
        .map((questionId, questionIndex) => {
          const question = form.questions.find((item) => item.id === questionId);
          if (!question) return null;

          const options = ('options' in question && Array.isArray(question.options))
            ? question.options.map((option, optionIndex) => ({
                text: option.label,
                value: option.value,
                order: optionIndex,
              }))
            : undefined;

          return {
            text: question.title || 'Untitled question',
            type: mapQuestionType(question.type),
            isRequired: question.required,
            order: questionIndex,
            options: options?.length ? options : undefined,
          } as V1SurveyQuestion;
        })
        .filter((q): q is V1SurveyQuestion => q !== null);

      if (questions.length === 0) return null;

      return {
        title: section.title || `Section ${sectionIndex + 1}`,
        description: section.description,
        order: sectionIndex,
        questions,
      } as V1SurveySection;
    })
    .filter((section): section is V1SurveySection => section !== null);

  return {
    title: form.meta.title,
    description: form.meta.description,
    isActive: true,
    sections,
  };
};

interface Props {
  initial?: FormDefinition;
}

const SIDEBAR_TOP = 88; // px — sidebar sticky offset + scroll target

export function BuilderCanvas({ initial }: Props) {
  const router = useRouter();
  const toast = useToast();
  const meta = useBuilderStore((s) => s.meta);
  const order = useBuilderStore((s) => s.questionOrder);
  const byId = useBuilderStore((s) => s.questionsById);
  const sections = useBuilderStore((s) => s.sections);
  const addQuestion = useBuilderStore((s) => s.addQuestion);
  const addQuestionToSection = useBuilderStore((s) => s.addQuestionToSection);
  const addSection = useBuilderStore((s) => s.addSection);
  const updateSection = useBuilderStore((s) => s.updateSection);
  const reset = useBuilderStore((s) => s.reset);
  const activeSectionId = useBuilderStore((s) => s.activeSectionId);

  const [showPicker, setShowPicker] = useState(false);
  const [sidebarMarginTop, setSidebarMarginTop] = useState(0);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  const sidebarColumnRef = useRef<HTMLDivElement>(null);

  const registerCard = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) cardRefs.current.set(id, el);
    else cardRefs.current.delete(id);
  }, []);

  const scrollToCard = useCallback((id: string) => {
    const el = cardRefs.current.get(id);
    const colEl = sidebarColumnRef.current;
    if (!el || !colEl) return;
    const cardDocTop = el.getBoundingClientRect().top + window.scrollY;
    const colDocTop = colEl.getBoundingClientRect().top + window.scrollY;
    setSidebarMarginTop(Math.max(0, cardDocTop - colDocTop));
  }, []);

  useEffect(() => {
    if (initial) {
      const byId: Record<string, (typeof initial.questions)[number]> = {};
      const orderArr: string[] = [];
      for (const q of initial.questions) {
        byId[q.id] = q;
        orderArr.push(q.id);
      }
      reset({
        meta: initial.meta,
        questionsById: byId,
        questionOrder: orderArr,
        sections: initial.sections?.length
          ? initial.sections
          : [{ id: 'sec_0', title: '', description: '', questionIds: orderArr, collapsed: false }],
      } as never);
    }
  }, [initial, reset]);

  const save = async (notify = true) => {
    const user = getAuthUser();
    const payload: FormDefinition = {
      meta: {
        ...meta,
        ownerId: meta.ownerId ?? user?.id,
        regionId: meta.regionId ?? user?.regionId ?? null,
        provinceId: meta.provinceId ?? user?.provinceId ?? null,
      },
      questions: order.map((id) => byId[id]),
      sections,
    };
    const res = await fetch('/api/forms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      if (notify) {
        toast?.show({ severity: 'success', summary: 'ບັນທຶກສຳເລັດ', life: 2000 });
        router.refresh();
      }
      return true;
    }

    const error = await res.text();
    toast?.show({ severity: 'error', summary: 'ບັນທຶກບໍ່ສຳເລັດ', detail: error, life: 4000 });
    return false;
  };

  const publish = async () => {
    const saved = await save(false);
    if (!saved) return;

    const payload: V1SurveyPayload = buildSurveyPayload({ meta, questions: order.map((id) => byId[id]), sections });
    const surveyRes = await fetch('/v1/surveys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!surveyRes.ok) {
      const errorBody = await surveyRes.json().catch(() => null);
      toast?.show({
        severity: 'error',
        summary: 'ການສ້າງ survey ລົ້ມເຫຼວ',
        detail: errorBody?.error || 'Invalid survey payload',
        life: 5000,
      });
      return;
    }

    const publishRes = await fetch(`/api/forms/${meta.id}/publish`, { method: 'POST' });
    if (!publishRes.ok) {
      const errorBody = await publishRes.json().catch(() => null);
      toast?.show({
        severity: 'warn',
        summary: 'ສ້າງ survey ສໍາເລັດ ແຕ່ເຜີຍແຜ່ພາຍໃນລອດບໍ່ສຳເລັດ',
        detail: errorBody?.error || 'Local publish failed',
        life: 5000,
      });
      return;
    }

    toast?.show({ severity: 'success', summary: 'ເຜີຍແຜ່ສຳເລັດ', life: 2000 });
    router.push(`/f/${meta.id}`);
  };

  const handleAddQuestion = () => {
    if (activeSectionId) {
      setShowPicker(true);
    } else {
      setShowPicker(true);
    }
  };

  const handlePickQuestion = (type: Parameters<typeof addQuestion>[0]) => {
    if (activeSectionId) {
      addQuestionToSection(type, activeSectionId);
    } else {
      addQuestion(type);
    }
    setShowPicker(false);
  };

  return (
    <div
      className="flex gap-3 justify-content-center"
      style={{ maxWidth: 960, margin: '0 auto', position: 'relative' }}
    >
      {/* ─── Main section column ─── */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {sections.map((sec, idx) => (
          <SectionCard
            key={sec.id}
            section={sec}
            index={idx}
            totalSections={sections.length}
            registerCard={registerCard}
            scrollToCard={scrollToCard}
          />
        ))}

        {/* Bottom actions */}
        <div className="flex justify-content-end gap-2 mt-3 mb-5">
          <Button label={lo.builder.save} icon="pi pi-save" outlined onClick={() => save()} />
          <Button label={lo.builder.publish} icon="pi pi-send" onClick={publish} />
        </div>
      </div>

      {/* ─── Floating sidebar ─── */}
      <div ref={sidebarColumnRef} style={{ width: 56, flexShrink: 0 }}>
        <BuilderSidebar
          stickyTop={SIDEBAR_TOP}
          marginTop={sidebarMarginTop}
          onAddQuestion={handleAddQuestion}
          onImportQuestion={() => {}}
          onAddTitleDesc={() => {
            if (activeSectionId) addQuestionToSection('long_text', activeSectionId);
            else addQuestion('long_text');
          }}
          onAddImage={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = (e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (activeSectionId) addQuestionToSection('image', activeSectionId);
                else addQuestion('image');
                const state = useBuilderStore.getState();
                const lastQid = state.questionOrder[state.questionOrder.length - 1];
                if (lastQid) {
                  state.updateQuestion(lastQid, { image: reader.result as string, imageAlign: 'center' } as never);
                }
              };
              reader.readAsDataURL(file);
            };
            input.click();
          }}
          onAddVideo={() => {}}
          onAddHeaderImage={() => {
            if (!activeSectionId) return;
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = (e) => {
              const file = (e.target as HTMLInputElement).files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                updateSection(activeSectionId, { headerImage: reader.result as string });
              };
              reader.readAsDataURL(file);
            };
            input.click();
          }}
          onAddSection={addSection}
        />
      </div>

      {/* ─── Question type picker dialog ─── */}
      <Dialog
        header={lo.builder.addQuestion}
        visible={showPicker}
        onHide={() => setShowPicker(false)}
        style={{ width: 340 }}
        modal
        draggable={false}
      >
        <FieldTypePicker onPick={handlePickQuestion} />
      </Dialog>
    </div>
  );
}

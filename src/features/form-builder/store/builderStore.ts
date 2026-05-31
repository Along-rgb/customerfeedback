'use client';

import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { FormMeta, Question, QuestionType, Section } from '@/types/form';

interface BuilderState {
  meta: FormMeta;
  questionsById: Record<string, Question>;
  questionOrder: string[];
  sections: Section[];
  activeSectionId: string | null;
  activeQuestionId: string | null;

  // meta actions
  setTitle: (title: string) => void;
  setDescription: (desc: string) => void;

  // question actions
  addQuestion: (type: QuestionType) => void;
  addQuestionToSection: (type: QuestionType, sectionId: string) => void;
  updateQuestion: (id: string, patch: Partial<Question>) => void;
  removeQuestion: (id: string) => void;
  duplicateQuestion: (id: string) => void;
  reorder: (fromIndex: number, toIndex: number) => void;
  reorderSectionQuestions: (sectionId: string, fromIdx: number, toIdx: number) => void;

  // section actions
  addSection: () => void;
  updateSection: (id: string, patch: Partial<Section>) => void;
  removeSection: (id: string) => void;
  duplicateSection: (id: string) => void;
  moveSection: (fromIndex: number, toIndex: number) => void;
  toggleSectionCollapse: (id: string) => void;
  setActiveSection: (id: string | null) => void;
  setActiveQuestion: (id: string | null) => void;

  reset: (initial?: Partial<BuilderState>) => void;
}

const nowIso = () => new Date().toISOString();

const createInitialQuestion = (type: QuestionType): Question => {
  const base = { id: nanoid(8), title: '', required: false } as const;
  switch (type) {
    case 'short_text':       return { ...base, type };
    case 'long_text':        return { ...base, type };
    case 'multiple_choice':  return { ...base, type, options: [{ id: nanoid(6), label: 'ຕົວເລືອກ 1', value: 'opt_1' }] };
    case 'checkbox':         return { ...base, type, options: [{ id: nanoid(6), label: 'ຕົວເລືອກ 1', value: 'opt_1' }] };
    case 'dropdown':         return { ...base, type, options: [{ id: nanoid(6), label: 'ຕົວເລືອກ 1', value: 'opt_1' }] };
    case 'linear_scale':     return { ...base, type, min: 1, max: 5 };
    case 'date':             return { ...base, type };
    case 'file':             return { ...base, type };
    case 'image':            return { ...base, type };
    case 'rating':           return { ...base, type };
    case 'multiple_topic_table':
      return {
        ...base,
        type,
        rows: [
          { id: nanoid(6), label: 'ຫົວຂໍ້ 1', value: 'row_1' },
          { id: nanoid(6), label: 'ຫົວຂໍ້ 2', value: 'row_2' },
          { id: nanoid(6), label: 'ຫົວຂໍ້ 3', value: 'row_3' },
        ],
        columns: [
          { id: nanoid(6), label: '1 - ໜ້ອຍທີ່ສຸດ', value: '1' },
          { id: nanoid(6), label: '2', value: '2' },
          { id: nanoid(6), label: '3', value: '3' },
          { id: nanoid(6), label: '4', value: '4' },
          { id: nanoid(6), label: '5 - ຫຼາຍທີ່ສຸດ', value: '5' },
        ],
      };
  }
};

const createInitialSection = (index: number): Section => ({
  id: nanoid(8),
  title: index === 0 ? '' : `ພາກສ່ວນໃໝ່`,
  description: '',
  questionIds: [],
  collapsed: false,
});

export const useBuilderStore = create<BuilderState>((set) => {
  const firstSection = createInitialSection(0);

  return {
    meta: {
      id: nanoid(10),
      title: 'ແບບສຳຫຼວດໃໝ່',
      description: '',
      version: 0,
      isPublished: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    questionsById: {},
    questionOrder: [],
    sections: [firstSection],
    activeSectionId: firstSection.id,
    activeQuestionId: null,

    setTitle: (title) =>
      set((s) => ({ meta: { ...s.meta, title, updatedAt: nowIso() } })),

    setDescription: (description) =>
      set((s) => ({ meta: { ...s.meta, description, updatedAt: nowIso() } })),

    addQuestion: (type) =>
      set((s) => {
        const q = createInitialQuestion(type);
        const sectionId = s.activeSectionId ?? s.sections[0]?.id;
        const sections = s.sections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, questionIds: [...sec.questionIds, q.id] }
            : sec,
        );
        return {
          questionsById: { ...s.questionsById, [q.id]: q },
          questionOrder: [...s.questionOrder, q.id],
          sections,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    addQuestionToSection: (type, sectionId) =>
      set((s) => {
        const q = createInitialQuestion(type);
        const sections = s.sections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, questionIds: [...sec.questionIds, q.id] }
            : sec,
        );
        return {
          questionsById: { ...s.questionsById, [q.id]: q },
          questionOrder: [...s.questionOrder, q.id],
          sections,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    updateQuestion: (id, patch) =>
      set((s) => {
        const existing = s.questionsById[id];
        if (!existing) return s;
        return {
          questionsById: { ...s.questionsById, [id]: { ...existing, ...patch } as Question },
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    removeQuestion: (id) =>
      set((s) => {
        const { [id]: _omit, ...rest } = s.questionsById;
        const sections = s.sections.map((sec) => ({
          ...sec,
          questionIds: sec.questionIds.filter((qid) => qid !== id),
        }));
        return {
          questionsById: rest,
          questionOrder: s.questionOrder.filter((qid) => qid !== id),
          sections,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    duplicateQuestion: (id) =>
      set((s) => {
        const src = s.questionsById[id];
        if (!src) return s;
        const copy = { ...src, id: nanoid(8) } as Question;
        const idx = s.questionOrder.indexOf(id);
        const newOrder = [...s.questionOrder];
        newOrder.splice(idx + 1, 0, copy.id);
        const sections = s.sections.map((sec) => {
          const qIdx = sec.questionIds.indexOf(id);
          if (qIdx === -1) return sec;
          const newQids = [...sec.questionIds];
          newQids.splice(qIdx + 1, 0, copy.id);
          return { ...sec, questionIds: newQids };
        });
        return {
          questionsById: { ...s.questionsById, [copy.id]: copy },
          questionOrder: newOrder,
          sections,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    reorder: (from, to) =>
      set((s) => {
        const order = [...s.questionOrder];
        const [moved] = order.splice(from, 1);
        order.splice(to, 0, moved);
        return { questionOrder: order, meta: { ...s.meta, updatedAt: nowIso() } };
      }),

    reorderSectionQuestions: (sectionId, fromIdx, toIdx) =>
      set((s) => {
        const sections = s.sections.map((sec) => {
          if (sec.id !== sectionId) return sec;
          const qids = [...sec.questionIds];
          const [moved] = qids.splice(fromIdx, 1);
          qids.splice(toIdx, 0, moved);
          return { ...sec, questionIds: qids };
        });
        const newOrder = sections.flatMap((sec) => sec.questionIds);
        return { sections, questionOrder: newOrder, meta: { ...s.meta, updatedAt: nowIso() } };
      }),

    // ─── Section actions ───────────────────────────────
    addSection: () =>
      set((s) => {
        const sec = createInitialSection(s.sections.length);
        return {
          sections: [...s.sections, sec],
          activeSectionId: sec.id,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    updateSection: (id, patch) =>
      set((s) => ({
        sections: s.sections.map((sec) =>
          sec.id === id ? { ...sec, ...patch } : sec,
        ),
        meta: { ...s.meta, updatedAt: nowIso() },
      })),

    removeSection: (id) =>
      set((s) => {
        if (s.sections.length <= 1) return s;
        const target = s.sections.find((sec) => sec.id === id);
        if (!target) return s;
        const removedQids = new Set(target.questionIds);
        const newQuestions = { ...s.questionsById };
        removedQids.forEach((qid) => delete newQuestions[qid]);
        const sections = s.sections.filter((sec) => sec.id !== id);
        return {
          sections,
          questionsById: newQuestions,
          questionOrder: s.questionOrder.filter((qid) => !removedQids.has(qid)),
          activeSectionId: s.activeSectionId === id ? sections[0]?.id ?? null : s.activeSectionId,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    duplicateSection: (id) =>
      set((s) => {
        const src = s.sections.find((sec) => sec.id === id);
        if (!src) return s;
        const newSec: Section = {
          ...src,
          id: nanoid(8),
          title: `${src.title} (ສຳເນົາ)`,
          questionIds: [],
        };
        const newQuestions = { ...s.questionsById };
        const newOrder = [...s.questionOrder];
        for (const qid of src.questionIds) {
          const q = s.questionsById[qid];
          if (!q) continue;
          const copy = { ...q, id: nanoid(8) } as Question;
          newQuestions[copy.id] = copy;
          newOrder.push(copy.id);
          newSec.questionIds.push(copy.id);
        }
        const idx = s.sections.findIndex((sec) => sec.id === id);
        const sections = [...s.sections];
        sections.splice(idx + 1, 0, newSec);
        return {
          sections,
          questionsById: newQuestions,
          questionOrder: newOrder,
          activeSectionId: newSec.id,
          meta: { ...s.meta, updatedAt: nowIso() },
        };
      }),

    moveSection: (from, to) =>
      set((s) => {
        const sections = [...s.sections];
        const [moved] = sections.splice(from, 1);
        sections.splice(to, 0, moved);
        return { sections, meta: { ...s.meta, updatedAt: nowIso() } };
      }),

    toggleSectionCollapse: (id) =>
      set((s) => ({
        sections: s.sections.map((sec) =>
          sec.id === id ? { ...sec, collapsed: !sec.collapsed } : sec,
        ),
      })),

    setActiveSection: (id) => set(() => ({ activeSectionId: id })),
    setActiveQuestion: (id) => set(() => ({ activeQuestionId: id })),

    reset: (initial) =>
      set((state) => ({
        ...state,
        ...(initial ?? {}),
      })),
  };
});

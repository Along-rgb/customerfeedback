'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { InputSwitch } from 'primereact/inputswitch';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Menu } from 'primereact/menu';
import { nanoid } from 'nanoid';
import type { Question, Option, QuestionType, ImageAlign } from '@/types/form';
import { useBuilderStore } from '@/modules/form-builder/store/builderStore';
import { RichTextEditor } from './RichTextEditor';
import { lo } from '@/lib/i18n/lo';

const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string; icon: string }[] = [
  { value: 'short_text', label: lo.question.short_text, icon: 'pi pi-minus' },
  { value: 'long_text', label: lo.question.long_text, icon: 'pi pi-align-justify' },
  { value: 'multiple_choice', label: lo.question.multiple_choice, icon: 'pi pi-circle' },
  { value: 'checkbox', label: lo.question.checkbox, icon: 'pi pi-check-square' },
  { value: 'dropdown', label: lo.question.dropdown, icon: 'pi pi-chevron-circle-down' },
  { value: 'file', label: lo.question.file, icon: 'pi pi-upload' },
  { value: 'linear_scale', label: lo.question.linear_scale, icon: 'pi pi-ellipsis-h' },
  { value: 'date', label: lo.question.date, icon: 'pi pi-calendar' },
];

interface Props {
  question: Question;
  index: number;
  sectionId: string;
  registerCard: (id: string, el: HTMLDivElement | null) => void;
  scrollToCard: (id: string) => void;
}

export function QuestionCard({ question, index, sectionId, registerCard, scrollToCard }: Props) {
  const menuRef = useRef<Menu>(null);
  const imageMenuRef = useRef<Menu>(null);
  const [showCaption, setShowCaption] = useState(false);
  const [imageSelected, setImageSelected] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!imageSelected) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (imageContainerRef.current && !imageContainerRef.current.contains(e.target as Node)) {
        setImageSelected(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [imageSelected]);

  const cardRef = useCallback((el: HTMLDivElement | null) => {
    registerCard(question.id, el);
  }, [question.id, registerCard]);
  const update = useBuilderStore((s) => s.updateQuestion);
  const remove = useBuilderStore((s) => s.removeQuestion);
  const dup = useBuilderStore((s) => s.duplicateQuestion);
  const reorderSectionQuestions = useBuilderStore((s) => s.reorderSectionQuestions);
  const [isDragging, setIsDragging] = useState(false);
  const dragOverPos = useRef<'before' | 'after'>('before');
  const setActiveQuestion = useBuilderStore((s) => s.setActiveQuestion);
  const setActiveSection = useBuilderStore((s) => s.setActiveSection);
  const sections = useBuilderStore((s) => s.sections);
  const activeQuestionId = useBuilderStore((s) => s.activeQuestionId);
  const isActive = activeQuestionId === question.id;

  const hasOptions =
    question.type === 'multiple_choice' || question.type === 'checkbox' || question.type === 'dropdown';

  const isImageCard = question.type === 'image';

  const addOption = () => {
    if (!hasOptions) return;
    const opts = (question as { options: Option[] }).options;
    update(question.id, {
      options: [...opts, { id: nanoid(6), label: `ຕົວເລືອກ ${opts.length + 1}`, value: `opt_${opts.length + 1}` }],
    } as Partial<Question>);
  };

  const updateOption = (oid: string, label: string) => {
    if (!hasOptions) return;
    const opts = (question as { options: Option[] }).options.map((o) =>
      o.id === oid ? { ...o, label, value: label.toLowerCase().replace(/\s+/g, '_') } : o,
    );
    update(question.id, { options: opts } as Partial<Question>);
  };

  const removeOption = (oid: string) => {
    if (!hasOptions) return;
    const opts = (question as { options: Option[] }).options.filter((o) => o.id !== oid);
    update(question.id, { options: opts } as Partial<Question>);
  };

  const updateOptionImage = (oid: string, image: string) => {
    if (!hasOptions) return;
    const opts = (question as { options: Option[] }).options.map((o) =>
      o.id === oid ? { ...o, image } : o,
    );
    update(question.id, { options: opts } as Partial<Question>);
  };

  const removeOptionImage = (oid: string) => {
    if (!hasOptions) return;
    const opts = (question as { options: Option[] }).options.map((o) =>
      o.id === oid ? { ...o, image: undefined } : o,
    );
    update(question.id, { options: opts } as Partial<Question>);
  };

  const handleOptionImageUpload = (oid: string) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          updateOptionImage(oid, reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleQuestionImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = () => {
          update(question.id, { image: reader.result as string, imageAlign: 'center' } as Partial<Question>);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const removeQuestionImage = () => {
    update(question.id, { image: undefined, imageAlign: undefined, imageCaption: undefined } as Partial<Question>);
    setShowCaption(false);
  };

  const setImageAlign = (align: ImageAlign) => {
    update(question.id, { imageAlign: align } as Partial<Question>);
  };

  const imageMenuItems = [
    { label: lo.imageMenu.alignLeft, icon: 'pi pi-align-left', command: () => setImageAlign('left') },
    { label: lo.imageMenu.alignCenter, icon: 'pi pi-align-center', command: () => setImageAlign('center') },
    { label: lo.imageMenu.alignRight, icon: 'pi pi-align-right', command: () => setImageAlign('right') },
    { separator: true },
    { label: lo.imageMenu.change, icon: 'pi pi-image', command: () => handleQuestionImageUpload() },
    { label: lo.imageMenu.remove, icon: 'pi pi-trash', command: () => removeQuestionImage() },
    { separator: true },
    { label: lo.imageMenu.addCaption, command: () => setShowCaption(true) },
  ];

  const changeType = (newType: QuestionType) => {
    const patch: Record<string, unknown> = { type: newType };
    if (newType === 'multiple_choice' || newType === 'checkbox' || newType === 'dropdown') {
      if (!hasOptions) {
        patch.options = [{ id: nanoid(6), label: 'ຕົວເລືອກ 1', value: 'opt_1' }];
      }
    }
    if (newType === 'linear_scale') {
      patch.min = 1;
      patch.max = 5;
    }
    update(question.id, patch as Partial<Question>);
  };

  const typeTemplate = (option: { label: string; icon: string } | null) => {
    if (!option) return null;
    return (
      <div className="flex align-items-center gap-2">
        <i className={option.icon} />
        <span>{option.label}</span>
      </div>
    );
  };

  const handleActivate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveQuestion(question.id);
    const sec = sections.find((s) => s.questionIds.includes(question.id));
    if (sec) setActiveSection(sec.id);
    scrollToCard(question.id);
  };

  return (
    <div
      className="question-card mb-3"
      data-question-id={question.id}
      ref={cardRef}
      onClick={handleActivate}
      onDragOver={(e) => {
        e.preventDefault();
        const target = e.currentTarget as HTMLDivElement;
        const rect = target.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        dragOverPos.current = e.clientY < midY ? 'before' : 'after';
        target.setAttribute('data-dragover', dragOverPos.current);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          (e.currentTarget as HTMLDivElement).removeAttribute('data-dragover');
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        (e.currentTarget as HTMLDivElement).removeAttribute('data-dragover');
        const sourceSectionId = e.dataTransfer.getData('application/section-id');
        const sourceIndexStr = e.dataTransfer.getData('application/question-index');
        if (!sourceSectionId || !sourceIndexStr) return;
        if (sourceSectionId !== sectionId) return; // same section only
        const fromIdx = parseInt(sourceIndexStr, 10);
        let toIdx = index;
        if (fromIdx === toIdx) return;
        if (fromIdx < toIdx && dragOverPos.current === 'before') toIdx -= 1;
        if (fromIdx > toIdx && dragOverPos.current === 'after') toIdx += 1;
        reorderSectionQuestions(sectionId, fromIdx, toIdx);
      }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 12,
        borderTop: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
        borderRight: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
        borderBottom: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
        borderLeft: `4px solid ${isActive ? 'var(--color-primary)' : 'transparent'}`,
        padding: '1.25rem',
        cursor: 'pointer',
        transition: 'border-color 0.2s, box-shadow 0.2s, opacity 0.2s, transform 0.2s, filter 0.2s',
        opacity: isDragging ? 0.4 : 1,
        boxShadow: isDragging ? '0 12px 28px rgba(0,0,0,0.20)' : undefined,
        transform: isDragging ? 'rotate(1.5deg) scale(1.02)' : undefined,
        filter: isDragging ? 'grayscale(0.2)' : undefined,
        position: 'relative',
      }}
    >
      {/* Drop indicator handled by CSS via data-dragover attribute */}
      {/* Drag handle */}
      <div
        className="flex justify-content-center mb-2 drag-handle"
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', question.id);
          e.dataTransfer.setData('application/question-index', String(index));
          e.dataTransfer.setData('application/section-id', sectionId);
          e.dataTransfer.effectAllowed = 'move';
          setIsDragging(true);

          // Styled ghost drag preview (rotate + shadow)
          const original = document.querySelector(`[data-question-id="${question.id}"]`) as HTMLElement | null;
          if (original) {
            const ghost = original.cloneNode(true) as HTMLElement;
            ghost.style.position = 'fixed';
            ghost.style.top = '-9999px';
            ghost.style.left = '-9999px';
            ghost.style.width = `${original.offsetWidth}px`;
            ghost.style.opacity = '0.92';
            ghost.style.transform = 'rotate(2deg)';
            ghost.style.boxShadow = '0 12px 24px rgba(0,0,0,0.18)';
            ghost.style.borderRadius = '12px';
            ghost.style.pointerEvents = 'none';
            document.body.appendChild(ghost);
            e.dataTransfer.setDragImage(ghost, 30, 30);
            setTimeout(() => {
              if (ghost.parentNode) document.body.removeChild(ghost);
            }, 0);
          }
        }}
        onDragEnd={() => setIsDragging(false)}
        style={{ cursor: 'move' }}
      >
        <i className="pi pi-ellipsis-h" style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }} />
      </div>

      {/* Image card: title + copy / delete / menu at top-right */}
      {isImageCard && (
        <div className="flex align-items-start gap-3 mb-3">
          <div className="flex-1">
            <RichTextEditor
              value={question.title}
              onChange={(html) => update(question.id, { title: html })}
              placeholder="ຊື່ຮູບພາບ"
              minHeight={32}
              fontSize="1rem"
              fontWeight={400}
              fontFamily="var(--font-body)"
              borderBottomColor="var(--color-border)"
              showListControls={false}
            />
          </div>
          <Button
            icon="pi pi-copy"
            rounded
            text
            style={{ color: 'var(--color-muted)' }}
            onClick={(e) => { e.stopPropagation(); dup(question.id); }}
            aria-label={lo.builder.duplicate}
          />
          <Button
            icon="pi pi-trash"
            rounded
            text
            style={{ color: 'var(--color-muted)' }}
            onClick={(e) => { e.stopPropagation(); remove(question.id); }}
            aria-label={lo.builder.delete}
          />
          <Menu model={[]} popup ref={menuRef} />
          <Button
            icon="pi pi-ellipsis-v"
            rounded
            text
            size="small"
            style={{ color: 'var(--color-muted)' }}
            onClick={(e) => { e.stopPropagation(); menuRef.current?.toggle(e); }}
          />
        </div>
      )}

      {/* Title row: rich text input + image btn + dropdown (non-image only) */}
      {!isImageCard && (
        <div className="flex gap-3 align-items-start mb-3">
          <div className="flex-1">
            <RichTextEditor
              value={question.title}
              onChange={(html) => update(question.id, { title: html })}
              placeholder={lo.question.placeholder}
              minHeight={32}
              fontSize="1rem"
              fontWeight={400}
              fontFamily="var(--font-body)"
              borderBottomColor="var(--color-border)"
              showListControls={false}
            />
          </div>
          <Button
            icon="pi pi-image"
            rounded
            text
            style={{ color: 'var(--color-muted)', width: 40, height: 40 }}
            aria-label="Add image"
            onClick={(e) => { e.stopPropagation(); handleQuestionImageUpload(); }}
          />
          <Dropdown
            value={question.type}
            options={QUESTION_TYPE_OPTIONS}
            onChange={(e) => changeType(e.value)}
            optionLabel="label"
            optionValue="value"
            itemTemplate={typeTemplate}
            valueTemplate={(option) => {
              const resolved = typeof option === 'string'
                ? QUESTION_TYPE_OPTIONS.find((o) => o.value === option)
                : QUESTION_TYPE_OPTIONS.find((o) => o.value === option?.value);
              if (!resolved) return null;
              return (
                <div className="flex align-items-center gap-2">
                  <i className={resolved.icon} style={{ color: 'var(--color-muted)' }} />
                  <span style={{ color: 'var(--color-muted)', fontWeight: 'bold' }}>
                    {resolved.label}
                  </span>
                </div>
              );
            }}
            className="question-type-dropdown"
            style={{ minWidth: 180 }}
          />
        </div>
      )}

      {/* Image upload placeholder for image cards without image */}
      {isImageCard && !question.image && (
        <div
          className="flex align-items-center justify-content-center mb-3"
          style={{
            border: '2px dashed var(--color-border)',
            borderRadius: 8,
            padding: '2rem',
            color: 'var(--color-muted)',
            cursor: 'pointer',
          }}
          onClick={(e) => { e.stopPropagation(); handleQuestionImageUpload(); }}
        >
          <i className="pi pi-image mr-2" style={{ fontSize: '1.5rem' }} />
          <span>ເພີ່ມຮູບພາບ</span>
        </div>
      )}

      {/* Question image */}
      {question.image && (
        <div className="mb-3" style={{ position: 'relative' }}>
          <div style={{ position: 'relative', display: 'inline-flex', width: '100%', justifyContent: question.imageAlign === 'left' ? 'flex-start' : question.imageAlign === 'right' ? 'flex-end' : 'center' }}>
            <div
              ref={imageContainerRef}
              style={{
                position: 'relative',
                display: 'inline-block',
                maxWidth: '100%',
                resize: imageSelected ? 'both' : 'none',
                overflow: 'hidden',
                border: imageSelected ? '2px solid #4285f4' : '2px solid transparent',
                cursor: 'default',
                minWidth: 100,
                minHeight: 60,
              }}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              onClick={(e) => { e.stopPropagation(); setImageSelected(true); }}
            >
              <img
                src={question.image}
                alt="Question"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />
              {/* Resize handle dots — only visible when selected */}
              {imageSelected && (
                <>
                  {/* Corners */}
                  <span style={{ position: 'absolute', top: -5, left: -5, width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'nwse-resize' }} />
                  <span style={{ position: 'absolute', top: -5, right: -5, width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'nesw-resize' }} />
                  <span style={{ position: 'absolute', bottom: -5, left: -5, width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'nesw-resize' }} />
                  <span style={{ position: 'absolute', bottom: -5, right: -5, width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'nwse-resize' }} />
                  {/* Edge midpoints */}
                  <span style={{ position: 'absolute', top: -5, left: '50%', transform: 'translateX(-50%)', width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'ns-resize' }} />
                  <span style={{ position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%)', width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'ns-resize' }} />
                  <span style={{ position: 'absolute', top: '50%', left: -5, transform: 'translateY(-50%)', width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'ew-resize' }} />
                  <span style={{ position: 'absolute', top: '50%', right: -5, transform: 'translateY(-50%)', width: 10, height: 10, background: '#4285f4', borderRadius: 2, cursor: 'ew-resize' }} />
                </>
              )}
              <Menu model={imageMenuItems} popup ref={imageMenuRef} />
              {imageSelected && (
                <Button
                  icon="pi pi-ellipsis-v"
                  rounded
                  text
                  size="small"
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    background: 'rgba(255,255,255,0.9)',
                    color: '#555',
                    width: 32,
                    height: 32,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                  }}
                  onClick={(e) => { e.stopPropagation(); imageMenuRef.current?.toggle(e); }}
                  aria-label="Image menu"
                />
              )}
            </div>
          </div>
          {(showCaption || question.imageCaption) && (
            <div style={{ textAlign: question.imageAlign || 'center', marginTop: 6 }}>
              <InputText
                value={question.imageCaption ?? ''}
                onChange={(e) => update(question.id, { imageCaption: e.target.value } as Partial<Question>)}
                placeholder="ເພີ່ມຄຳບັນຍາຍ..."
                className="w-full"
                style={{
                  borderTop: 'none',
                  borderRight: 'none',
                  borderLeft: 'none',
                  borderBottom: '1px solid var(--color-border)',
                  borderRadius: 0,
                  padding: '0.3rem 0',
                  textAlign: question.imageAlign || 'center',
                  color: 'var(--color-muted)',
                  fontSize: '0.85rem',
                  maxWidth: 400,
                  background: 'transparent',
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Short text preview */}
      {question.type === 'short_text' && (
        <div className="mb-3">
          <InputText
            disabled
            placeholder="ຄຳຕອບສັ້ນ"
            className="w-full"
            style={{
              borderTop: 'none',
              borderRight: 'none',
              borderLeft: 'none',
              borderBottom: '1px dotted var(--color-border)',
              borderRadius: 0,
              padding: '0.5rem 0',
              background: 'transparent',
              color: 'var(--color-muted)',
              width: '50%',
            }}
          />
        </div>
      )}

      {/* Long text preview */}
      {question.type === 'long_text' && (
        <div className="mb-3">
          <InputText
            disabled
            placeholder="ຄຳຕອບແບບຍາວ"
            className="w-full"
            style={{
              borderTop: 'none',
              borderRight: 'none',
              borderLeft: 'none',
              borderBottom: '1px dotted var(--color-border)',
              borderRadius: 0,
              padding: '0.5rem 0',
              background: 'transparent',
              color: 'var(--color-muted)',
              width: '80%',
            }}
          />
        </div>
      )}

      {/* Date preview */}
      {question.type === 'date' && (
        <div className="mb-3">
          <div className="flex align-items-center gap-2" style={{ color: 'var(--color-muted)' }}>
            <i className="pi pi-calendar" />
            <InputText
              disabled
              placeholder="ວັນ / ເດືອນ / ປີ"
              style={{
                borderTop: 'none',
                borderRight: 'none',
                borderLeft: 'none',
                borderBottom: '1px dotted var(--color-border)',
                borderRadius: 0,
                padding: '0.5rem 0',
                background: 'transparent',
                color: 'var(--color-muted)',
                width: 180,
              }}
            />
          </div>
        </div>
      )}

      {/* File upload preview */}
      {question.type === 'file' && (
        <div className="mb-3">
          <div
            className="flex align-items-center justify-content-center"
            style={{
              border: '2px dashed var(--color-border)',
              borderRadius: 8,
              padding: '1.5rem',
              color: 'var(--color-muted)',
            }}
          >
            <i className="pi pi-upload mr-2" />
            <span>ອັບໂຫຼດໄຟລ໌</span>
          </div>
        </div>
      )}

      {/* Options area */}
      {hasOptions && (
        <div className="mb-3 pl-2">
          {(question as { options: Option[] }).options.map((o, oIdx) => (
            <div key={o.id} className="mb-2">
              <div className="flex gap-2 align-items-center">
                {question.type === 'checkbox' ? (
                  <i className="pi pi-stop" style={{ color: 'var(--color-muted)' }} />
                ) : question.type === 'dropdown' ? (
                  <span style={{ color: 'var(--color-muted)', fontWeight: 500, minWidth: 20, textAlign: 'center' }}>{oIdx + 1}.</span>
                ) : (
                  <i className="pi pi-circle" style={{ color: 'var(--color-muted)' }} />
                )}
                <InputText
                  value={/^ຕົວເລືອກ \d+$/.test(o.label) ? '' : o.label}
                  placeholder={`ຕົວເລືອກ ${oIdx + 1}`}
                  onChange={(e) => updateOption(o.id, e.target.value || `ຕົວເລືອກ ${oIdx + 1}`)}
                  className="flex-1"
                  style={{
                    borderTop: 'none',
                    borderRight: 'none',
                    borderLeft: 'none',
                    borderBottom: '1px solid var(--color-border)',
                    borderRadius: 0,
                    padding: '0.4rem 0',
                  }}
                />
                <Button
                  icon="pi pi-image"
                  rounded
                  text
                  size="small"
                  style={{ color: 'var(--color-muted)' }}
                  onClick={() => handleOptionImageUpload(o.id)}
                  aria-label="Add option image"
                />
                <Button icon="pi pi-times" rounded text size="small" onClick={() => removeOption(o.id)} />
              </div>
              {o.image && (
                <div className="flex align-items-center gap-2 mt-1" style={{ marginLeft: 28 }}>
                  <img
                    src={o.image}
                    alt={o.label}
                    style={{ maxWidth: 150, maxHeight: 100, borderRadius: 6, objectFit: 'cover' }}
                  />
                  <Button
                    icon="pi pi-times"
                    rounded
                    text
                    size="small"
                    style={{ color: 'var(--color-danger, #e74c3c)' }}
                    onClick={() => removeOptionImage(o.id)}
                    aria-label="Remove option image"
                  />
                </div>
              )}
            </div>
          ))}
          <div className="flex align-items-center gap-2 mt-2">
            {question.type === 'checkbox' ? (
              <i className="pi pi-stop" style={{ color: 'var(--color-muted)' }} />
            ) : question.type === 'dropdown' ? (
              <span style={{ color: 'var(--color-muted)', fontWeight: 500, minWidth: 20, textAlign: 'center' }}>{(question as { options: Option[] }).options.length + 1}.</span>
            ) : (
              <i className="pi pi-circle" style={{ color: 'var(--color-muted)' }} />
            )}
            <span
              style={{ color: 'var(--color-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
              onClick={addOption}
            >
              {lo.question.addOption}
            </span>
            <span style={{ color: 'var(--color-muted)', margin: '0 0.25rem' }}>ຫຼື</span>
            <span
              style={{ color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}
              onClick={addOption}
            >
              {lo.question.addOther}
            </span>
          </div>
        </div>
      )}

      {/* Linear scale config */}
      {question.type === 'linear_scale' && (
        <div className="flex gap-3 align-items-center mb-3">
          <label style={{ fontSize: '0.9rem' }}>Min</label>
          <InputNumber
            value={question.min}
            onValueChange={(e) => update(question.id, { min: e.value ?? 1 } as Partial<Question>)}
            showButtons
            style={{ width: '6rem' }}
          />
          <label style={{ fontSize: '0.9rem' }}>Max</label>
          <InputNumber
            value={question.max}
            onValueChange={(e) => update(question.id, { max: e.value ?? 5 } as Partial<Question>)}
            showButtons
            style={{ width: '6rem' }}
          />
        </div>
      )}

      {/* Bottom action bar (hidden for image cards) */}
      {!isImageCard && (
        <div
          className="flex justify-content-end align-items-center gap-3"
          style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', marginTop: '0.5rem' }}
        >
          <Button
            icon="pi pi-copy"
            rounded
            text
            style={{ color: 'var(--color-muted)' }}
            onClick={() => dup(question.id)}
            aria-label={lo.builder.duplicate}
          />
          <Button
            icon="pi pi-trash"
            rounded
            text
            style={{ color: 'var(--color-muted)' }}
            onClick={() => remove(question.id)}
            aria-label={lo.builder.delete}
          />

          <div style={{ width: 1, height: 24, background: 'var(--color-border)' }} />

          <span style={{ fontSize: '0.9rem', color: 'var(--color-text)' }}>{lo.question.required}</span>
          <InputSwitch
            checked={question.required}
            onChange={(e) => update(question.id, { required: !!e.value })}
          />

          <Menu model={[]} popup ref={menuRef} />
          <Button
            icon="pi pi-ellipsis-v"
            rounded
            text
            size="small"
            style={{ color: 'var(--color-muted)' }}
            onClick={(e) => menuRef.current?.toggle(e)}
          />
        </div>
      )}
    </div>
  );
}

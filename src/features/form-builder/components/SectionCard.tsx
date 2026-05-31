'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { Tooltip } from 'primereact/tooltip';
import type { MenuItem } from 'primereact/menuitem';
import type { Section } from '@/types/form';
import { useBuilderStore } from '@/features/form-builder/store/builderStore';
import { QuestionCard } from './QuestionCard';
import { RichTextEditor } from './RichTextEditor';
import { lo } from '@/lib/i18n/lo';

interface Props {
  section: Section;
  index: number;
  totalSections: number;
  registerCard: (id: string, el: HTMLDivElement | null) => void;
  scrollToCard: (id: string) => void;
}

export function SectionCard({ section, index, totalSections, registerCard, scrollToCard }: Props) {
  const sectionWrapperRef = useCallback((el: HTMLDivElement | null) => {
    registerCard(section.id, el);
  }, [section.id, registerCard]);
  const menuRef = useRef<Menu>(null);
  const headerImageRef = useRef<HTMLDivElement>(null);
  const [headerImageSelected, setHeaderImageSelected] = useState(false);
  const [headerImageRotate, setHeaderImageRotate] = useState(0);

  useEffect(() => {
    if (!headerImageSelected) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerImageRef.current && !headerImageRef.current.contains(e.target as Node)) {
        setHeaderImageSelected(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [headerImageSelected]);

  const questionsById = useBuilderStore((s) => s.questionsById);
  const activeSectionId = useBuilderStore((s) => s.activeSectionId);
  const updateSection = useBuilderStore((s) => s.updateSection);
  const removeSection = useBuilderStore((s) => s.removeSection);
  const duplicateSection = useBuilderStore((s) => s.duplicateSection);
  const toggleCollapse = useBuilderStore((s) => s.toggleSectionCollapse);
  const setActiveSection = useBuilderStore((s) => s.setActiveSection);
  const setActiveQuestion = useBuilderStore((s) => s.setActiveQuestion);

  const handleChangeHeaderImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        updateSection(section.id, { headerImage: reader.result as string });
        setHeaderImageRotate(0);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const isActive = activeSectionId === section.id;
  const isFirst = index === 0;
  const hasRealDescription = !!section.description && section.description.replace(/<[^>]*>/g, '').trim().length > 0;
  const hasQuestionsAttached = !section.collapsed && section.questionIds.length > 0 && !hasRealDescription;

  const menuItems: MenuItem[] = [
    {
      label: lo.section.duplicateSection,
      icon: 'pi pi-copy',
      command: () => duplicateSection(section.id),
    },
    {
      label: lo.section.moveSection,
      icon: 'pi pi-arrows-v',
      disabled: true,
    },
    {
      separator: true,
    },
    {
      label: lo.section.deleteSection,
      icon: 'pi pi-trash',
      className: 'p-menuitem-danger',
      disabled: totalSections <= 1,
      command: () => removeSection(section.id),
    },
  ];

  return (
    <div
      className="section-wrapper mb-4"
      ref={sectionWrapperRef}
      onClick={() => {
        setActiveSection(section.id);
        setActiveQuestion(null);
        scrollToCard(section.id);
      }}
    >
      {/* Section header image — full width at top */}
      {section.headerImage && (
        <div
          ref={headerImageRef}
          style={{
            borderRadius: 12,
            overflow: 'hidden',
            marginBottom: '0.5rem',
            border: headerImageSelected ? '2px solid #4285f4' : '1px solid var(--color-border)',
            position: 'relative',
            cursor: 'pointer',
          }}
          onClick={(e) => {
            e.stopPropagation();
            setHeaderImageSelected(true);
            setActiveSection(section.id);
            setActiveQuestion(null);
          }}
        >
          <img
            src={section.headerImage}
            alt="Section header"
            style={{
              width: '100%',
              maxHeight: 280,
              objectFit: 'cover',
              display: 'block',
              transform: `rotate(${headerImageRotate}deg)`,
              transition: 'transform 0.3s ease',
            }}
          />
          {headerImageSelected && (
            <div
              style={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                display: 'flex',
                gap: 6,
                background: 'rgba(0,0,0,0.6)',
                borderRadius: 8,
                padding: '6px 8px',
                zIndex: 2,
              }}
            >
              <Button
                icon="pi pi-refresh"
                rounded
                text
                size="small"
                style={{ color: '#fff', width: 32, height: 32 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setHeaderImageRotate((r) => (r + 90) % 360);
                }}
                aria-label="ກັບຮູບ"
              />
              <Button
                icon="pi pi-upload"
                rounded
                text
                size="small"
                style={{ color: '#fff', width: 32, height: 32 }}
                onClick={(e) => { e.stopPropagation(); handleChangeHeaderImage(); }}
                aria-label="ປ່ຽນຮູບ"
              />
              <Button
                icon="pi pi-trash"
                rounded
                text
                size="small"
                style={{ color: '#fff', width: 32, height: 32 }}
                onClick={(e) => {
                  e.stopPropagation();
                  updateSection(section.id, { headerImage: undefined });
                  setHeaderImageSelected(false);
                  setHeaderImageRotate(0);
                }}
                aria-label="ລົບ"
              />
            </div>
          )}
        </div>
      )}

      {/* Floating badge — outside top-left */}
      <span
        className="section-badge"
        style={{
          display: 'inline-block',
          background: isFirst ? '#b3e5fc' : '#d1c4e9',
          color: isFirst ? '#01579b' : '#4527a0',
          padding: '0.25rem 0.85rem',
          borderRadius: 20,
          fontSize: '0.8rem',
          fontWeight: 600,
          marginBottom: '0.5rem',
        }}
      >
        {lo.section.label} {index + 1} {lo.section.sectionOf} {totalSections}
      </span>

      {/* Section header card */}
      <div
        className="section-card"
        style={{
          background: 'var(--color-surface)',
          borderRadius: hasQuestionsAttached ? '12px 12px 0 0' : 12,
          border: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--color-border)'}`,
          overflow: 'hidden',
          transition: 'border-color 0.2s',
        }}
      >
        {/* Top accent border */}
        <div
          style={{
            height: 8,
            background: isFirst
              ? 'linear-gradient(90deg, #4fc3f7, #29b6f6, #03a9f4)'
              : 'var(--color-primary)',
            borderRadius: '12px 12px 0 0',
          }}
        />

        {/* Actions row */}
        <div className="flex justify-content-end align-items-center px-4 pt-2">
          <div className="flex align-items-center gap-1">
            <Tooltip target=".collapse-btn" position="bottom" />
            <Button
              icon={`pi ${section.collapsed ? 'pi-chevron-down' : 'pi-chevron-up'}`}
              rounded
              text
              size="small"
              className="collapse-btn"
              data-pr-tooltip={section.collapsed ? lo.section.expand : lo.section.collapse}
              onClick={(e) => {
                e.stopPropagation();
                toggleCollapse(section.id);
              }}
            />
            <Menu model={menuItems} popup ref={menuRef} />
            <Button
              icon="pi pi-ellipsis-v"
              rounded
              text
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                menuRef.current?.toggle(e);
              }}
            />
          </div>
        </div>

        {/* Section content */}
        {!section.collapsed && (
          <div className="px-4 pb-4">
            {/* Title with rich text toolbar */}
            {isFirst ? (
              <RichTextEditor
                value={useBuilderStore.getState().meta.title}
                onChange={(html) => {
                  useBuilderStore.getState().setTitle(html);
                  updateSection(section.id, { title: html });
                }}
                placeholder={lo.builder.title}
                minHeight={40}
                fontSize="1.6rem"
                fontWeight={700}
                fontFamily="var(--font-heading)"
                borderBottomColor="var(--color-primary)"
                showListControls={false}
              />
            ) : (
              <RichTextEditor
                value={section.title}
                onChange={(html) => updateSection(section.id, { title: html })}
                placeholder={lo.section.defaultTitle}
                minHeight={36}
                fontSize="1.3rem"
                fontWeight={600}
                fontFamily="var(--font-heading)"
                borderBottomColor="var(--color-primary)"
                showListControls={false}
              />
            )}

            {/* Description with rich text toolbar */}
            {isFirst ? (
              <RichTextEditor
                value={useBuilderStore.getState().meta.description ?? ''}
                onChange={(html) => {
                  useBuilderStore.getState().setDescription(html);
                  updateSection(section.id, { description: html });
                }}
                placeholder={lo.builder.description}
                minHeight={80}
              />
            ) : (
              <RichTextEditor
                value={section.description ?? ''}
                onChange={(html) => updateSection(section.id, { description: html })}
                placeholder={lo.builder.description}
                minHeight={50}
              />
            )}
          </div>
        )}

        {/* Collapsed preview */}
        {section.collapsed && (
          <div className="px-4 py-3" style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
            <strong>
              {isFirst ? useBuilderStore.getState().meta.title : section.title || lo.section.defaultTitle}
            </strong>
            <span className="ml-2">· {section.questionIds.length} ຄຳຖາມ</span>
          </div>
        )}
      </div>

      {/* Question cards — rendered OUTSIDE the section card */}
      {!section.collapsed && (
        <div className="section-questions">
          {section.questionIds.length === 0 && (
            <div
              className="text-center py-4 card-surface mt-3"
              style={{ color: 'var(--color-muted)', fontSize: '0.9rem', borderRadius: 12 }}
            >
              <i className="pi pi-inbox" style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.5rem' }} />
              ກົດປຸ່ມເພື່ອເພີ່ມຄຳຖາມຂໍ້ທຳອິດ
            </div>
          )}
          {section.questionIds.map((qid, qIdx) => {
            const question = questionsById[qid];
            if (!question) return null;
            return (
              <QuestionCard
                key={qid}
                question={question}
                index={qIdx}
                sectionId={section.id}
                registerCard={registerCard}
                scrollToCard={scrollToCard}
                attachTop={qIdx === 0 && !hasRealDescription}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

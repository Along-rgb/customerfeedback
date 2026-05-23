'use client';

import { Button } from 'primereact/button';
import { Tooltip } from 'primereact/tooltip';
import { lo } from '@/lib/i18n/lo';

interface Props {
  stickyTop: number;
  marginTop?: number;
  onAddQuestion: () => void;
  onImportQuestion: () => void;
  onAddTitleDesc: () => void;
  onAddImage: () => void;
  onAddHeaderImage: () => void;
  onAddVideo: () => void;
  onAddSection: () => void;
}

function SideBtn({ icon, tooltip, onClick }: { icon: string; tooltip: string; onClick: () => void }) {
  return (
    <Button
      icon={`pi ${icon}`}
      rounded
      text
      className="sidebar-btn"
      data-pr-tooltip={tooltip}
      style={{ width: 44, height: 44, fontSize: '1.2rem', color: '#555' }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    />
  );
}

export function BuilderSidebar({
  stickyTop,
  marginTop = 0,
  onAddQuestion,
  onImportQuestion,
  onAddTitleDesc,
  onAddImage,
  onAddHeaderImage,
  onAddVideo,
  onAddSection,
}: Props) {
  return (
    <div
      className="builder-sidebar flex flex-column align-items-center gap-1"
      style={{
        position: 'sticky',
        top: stickyTop,
        marginTop,
        background: 'var(--color-surface)',
        borderRadius: 12,
        border: '1px solid var(--color-border)',
        padding: '0.5rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        transition: 'margin-top 0.3s ease',
      }}
    >
      <Tooltip target=".sidebar-btn" position="right" />

      {/* ─── Always-visible: add actions ─── */}
      <SideBtn icon="pi-plus-circle" tooltip={lo.sidebar.addQuestion} onClick={onAddQuestion} />
      <SideBtn icon="pi-file-import" tooltip={lo.sidebar.importQuestion} onClick={onImportQuestion} />
      <SideBtn icon="pi-align-left" tooltip={lo.sidebar.addTitleDesc} onClick={onAddTitleDesc} />
      <SideBtn icon="pi-image" tooltip={lo.sidebar.addImage} onClick={onAddImage} />
      <SideBtn icon="pi-images" tooltip={lo.sidebar.addHeaderImage} onClick={onAddHeaderImage} />
      <SideBtn icon="pi-video" tooltip={lo.sidebar.addVideo} onClick={onAddVideo} />
      <SideBtn icon="pi-table" tooltip={lo.sidebar.addSection} onClick={onAddSection} />

    </div>
  );
}

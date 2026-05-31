'use client';

import { useRef, useCallback, useEffect, useState } from 'react';

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  fontSize?: string;
  fontWeight?: number;
  fontFamily?: string;
  borderBottomColor?: string;
  showListControls?: boolean;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
  minHeight = 60,
  fontSize = '0.95rem',
  fontWeight = 400,
  fontFamily = 'var(--font-body)',
  borderBottomColor = 'var(--color-border)',
  showListControls = true,
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef(value || '');
  const initializedRef = useRef(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      if (!initializedRef.current || value !== lastHtmlRef.current) {
        editorRef.current.innerHTML = value || '';
        initializedRef.current = true;
      }
      lastHtmlRef.current = value || '';
    }
  }, [value]);

  const execCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const handleLink = useCallback(() => {
    const url = window.prompt('URL:');
    if (url) {
      execCommand('createLink', url);
    }
  }, [execCommand]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      lastHtmlRef.current = html;
      onChange(html);
    }
  }, [onChange]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback((e: React.FocusEvent) => {
    // Check if focus is moving to a toolbar button inside this container
    const relatedTarget = e.relatedTarget as Node | null;
    if (containerRef.current && relatedTarget && containerRef.current.contains(relatedTarget)) {
      return; // Don't hide toolbar if clicking toolbar buttons
    }
    setIsFocused(false);
  }, []);

  return (
    <div ref={containerRef} className="rich-text-editor" onBlur={handleBlur}>
      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="rich-text-content"
        onInput={handleInput}
        onFocus={handleFocus}
        data-placeholder={placeholder}
        style={{
          minHeight,
          padding: '0.5rem 0',
          outline: 'none',
          borderBottom: isFocused
            ? `2px solid ${borderBottomColor}`
            : '1px solid var(--color-border)',
          fontSize,
          fontWeight,
          lineHeight: 1.6,
          fontFamily,
          color: 'var(--color-text)',
        }}
      />

      {/* Formatting toolbar — only visible when focused */}
      {isFocused && (
        <div
          className="flex align-items-center gap-1 mt-2"
          style={{ paddingTop: '0.25rem' }}
        >
          <button
            type="button"
            className="rich-text-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              color: 'var(--color-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Bold"
          >
            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>B</span>
          </button>

          <button
            type="button"
            className="rich-text-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              color: 'var(--color-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Italic"
          >
            <span style={{ fontStyle: 'italic', fontSize: '1.1rem' }}>I</span>
          </button>

          <button
            type="button"
            className="rich-text-btn"
            onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              color: 'var(--color-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Underline"
          >
            <span style={{ textDecoration: 'underline', fontSize: '1.1rem' }}>U</span>
          </button>

          <button
            type="button"
            className="rich-text-btn"
            onMouseDown={(e) => { e.preventDefault(); handleLink(); }}
            style={{
              width: 36,
              height: 36,
              padding: 0,
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 6,
              color: 'var(--color-text)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Link"
          >
            <i className="pi pi-link" style={{ fontSize: '0.9rem' }} />
          </button>

          {showListControls && (
            <>
              <button
                type="button"
                className="rich-text-btn"
                onMouseDown={(e) => { e.preventDefault(); execCommand('insertOrderedList'); }}
                style={{
                  width: 36,
                  height: 36,
                  padding: 0,
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 6,
                  color: 'var(--color-text)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Ordered list"
              >
                <i className="pi pi-list" style={{ fontSize: '0.9rem' }} />
                <span style={{ fontSize: '0.65rem', marginLeft: 2, fontWeight: 700 }}>1</span>
              </button>

              <button
                type="button"
                className="rich-text-btn"
                onMouseDown={(e) => { e.preventDefault(); execCommand('insertUnorderedList'); }}
                style={{
                  width: 36,
                  height: 36,
                  padding: 0,
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 6,
                  color: 'var(--color-text)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Bullet list"
              >
                <i className="pi pi-list" style={{ fontSize: '0.9rem' }} />
              </button>
            </>
          )}

        </div>
      )}
    </div>
  );
}

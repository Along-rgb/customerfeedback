'use client';

import React from 'react';

interface TruncatedCellProps {
  text: string;
  maxLen?: number;
}

export function TruncatedCell({ text, maxLen = 20 }: TruncatedCellProps) {
  const [hovered, setHovered] = React.useState(false);
  const needsTooltip = text.length > maxLen;
  const display = needsTooltip ? text.slice(0, maxLen) + '...' : text;

  return (
    <div
      style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span
        style={{
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {display}
      </span>
      {needsTooltip && hovered && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 6,
            background: '#ffffff',
            color: '#000000',
            padding: '8px 12px',
            borderRadius: 6,
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            border: '1px solid #e5e7eb',
            fontSize: '0.8rem',
            whiteSpace: 'nowrap',
            zIndex: 1000,
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}

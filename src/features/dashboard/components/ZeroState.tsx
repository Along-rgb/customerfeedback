'use client';

import React from 'react';

interface ZeroStateProps {
  message?: string;
}

export const ZeroState: React.FC<ZeroStateProps> = ({
  message = 'ບໍ່ມີການບັນທຶກການສົ່ງຂໍ້ມູນໃນຊ່ວງເວລານີ້. ຣີເຊັດເພື່ອໂຫຼດຂໍ້ມູນໃໝ່.',
}) => {
  return (
    <div
      className="card-surface"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.5rem',
        gap: '0.75rem',
        textAlign: 'center',
        minHeight: 200,
      }}
    >
      <i
        className="pi pi-info-circle"
        style={{ fontSize: '2rem', color: '#9ca3af' }}
      />
      <p style={{ margin: 0, color: '#727780', fontSize: '0.95rem', lineHeight: 1.5 }}>
        {message}
      </p>
    </div>
  );
};

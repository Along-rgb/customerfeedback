'use client';

import { Button } from 'primereact/button';
import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <div className="flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <div className="card-surface text-center" style={{ maxWidth: 480, padding: '3rem' }}>
        <i className="pi pi-lock" style={{ fontSize: '4rem', color: 'var(--color-primary)' }} />
        <h1 style={{ margin: '1rem 0 0.5rem' }}>ບໍ່ມີສິດເຂົ້າເຖິງ</h1>
        <p style={{ color: 'var(--color-muted)' }}>
          ທ່ານບໍ່ມີສິດເຂົ້າເຖິງໜ້ານີ້. ກະລຸນາຕິດຕໍ່ຜູ້ຄຸ້ມຄອງລະບົບ.
        </p>
        <div className="flex gap-2 justify-content-center mt-4">
          <Button label="ກັບໄປໜ້າຫຼັກ" icon="pi pi-home" onClick={() => router.push('/')} />
          <Button label="ອອກຈາກລະບົບ" icon="pi pi-sign-out" outlined onClick={() => router.push('/login')} />
        </div>
      </div>
    </div>
  );
}

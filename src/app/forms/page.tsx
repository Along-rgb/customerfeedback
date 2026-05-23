'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { formsService } from '@/services/forms.service';
import { lo } from '@/lib/i18n/lo';
import type { FormDefinition } from '@/types/form';

export const dynamic = 'force-dynamic';

export default function FormsListPage() {
  const [forms, setForms] = useState<FormDefinition[]>([]);

  useEffect(() => {
    setForms(formsService.list());
  }, []);

  const visibleForms = useMemo(() => forms, [forms]);

  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main">
        <div className="flex justify-content-between align-items-center mb-3">
          <h1>{lo.nav.forms}</h1>
          <Link href="/forms/new">
            <button className="p-button p-component">
              <i className="pi pi-plus mr-2" /> {lo.nav.newForm}
            </button>
          </Link>
        </div>

        {visibleForms.length === 0 ? (
          <div className="card-surface text-center" style={{ color: 'var(--color-muted)' }}>
            <i className="pi pi-inbox" style={{ fontSize: '2.5rem' }} />
            <p>ຍັງບໍ່ມີແບບຟອມ. ສ້າງແບບຟອມໃໝ່ເພື່ອເລີ່ມຕົ້ນ.</p>
          </div>
        ) : (
          <div className="grid">
            {visibleForms.map((f) => (
              <div key={f.meta.id} className="col-12 md:col-6 lg:col-4">
                <Link href={`/forms/${f.meta.id}/edit`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card-surface" style={{ cursor: 'pointer' }}>
                    <h3 style={{ marginTop: 0 }}>{f.meta.title}</h3>
                    <p style={{ color: 'var(--color-muted)' }}>{f.meta.description || '—'}</p>
                    <div className="flex justify-content-between" style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      <span>{f.questions.length} ຄຳຖາມ</span>
                      <span>{f.meta.isPublished ? 'ເຜີຍແຜ່ແລ້ວ' : 'ຍັງບໍ່ເຜີຍແຜ່'}</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

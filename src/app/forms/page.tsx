'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Topbar } from '@/components/layout/Topbar';
import { lo } from '@/lib/i18n/lo';
import { surveyApiService } from '@/lib/api/survey.service';
import type { Survey } from '@/types/v1';

export default function FormsListPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    surveyApiService.list({ limit: 50 })
      .then((res) => setSurveys(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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

        {loading ? (
          <div className="flex justify-content-center py-5">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
          </div>
        ) : surveys.length === 0 ? (
          <div className="card-surface text-center" style={{ color: 'var(--color-muted)' }}>
            <i className="pi pi-inbox" style={{ fontSize: '2.5rem' }} />
            <p>ຍັງບໍ່ມີແບບຟອມ. ສ້າງແບບຟອມໃໝ່ເພື່ອເລີ່ມຕົ້ນ.</p>
          </div>
        ) : (
          <div className="grid">
            {surveys.map((s) => (
              <div key={s.id} className="col-12 md:col-6 lg:col-4">
                <Link href={`/f/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card-surface" style={{ cursor: 'pointer' }}>
                    <h3 style={{ marginTop: 0 }}>{s.title}</h3>
                    <p style={{ color: 'var(--color-muted)' }}>{s.description || '—'}</p>
                    <div className="flex justify-content-between" style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      <span>{(s.sections ?? []).reduce((sum, sec) => sum + (sec.questions?.length ?? 0), 0)} ຄຳຖາມ</span>
                      <span>{s.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດ'}</span>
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

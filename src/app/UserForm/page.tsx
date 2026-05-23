import Link from 'next/link';
import { formsService } from '@/services/forms.service';
import { lo } from '@/lib/i18n/lo';

export const dynamic = 'force-dynamic';

export default function UserFormPage() {
  const allForms = formsService.list();
  // Show only published forms to users
  const publishedForms = allForms.filter((f) => f.meta.isPublished);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <main className="app-main">
        <div className="mb-3">
          <h1>ແບບຟອມສຳຫຼວດ</h1>
          <p style={{ color: 'var(--color-muted)' }}>ເລືອກແບບຟອມທີ່ທ່ານຕ້ອງການຕອບ</p>
        </div>

        {publishedForms.length === 0 ? (
          <div className="card-surface text-center" style={{ color: 'var(--color-muted)' }}>
            <i className="pi pi-inbox" style={{ fontSize: '2.5rem' }} />
            <p>ຍັງບໍ່ມີແບບຟອມທີ່ເປີດໃຫ້ຕອບ.</p>
          </div>
        ) : (
          <div className="grid">
            {publishedForms.map((f) => (
              <div key={f.meta.id} className="col-12 md:col-6 lg:col-4">
                <Link href={`/f/${f.meta.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="card-surface" style={{ cursor: 'pointer' }}>
                    <h3 style={{ marginTop: 0 }}>{f.meta.title}</h3>
                    <p style={{ color: 'var(--color-muted)', marginBottom: '0.5rem' }}>
                      {f.meta.description || '—'}
                    </p>
                    <div className="flex align-items-center gap-2" style={{ fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                      <i className="pi pi-list" />
                      <span>{f.questions.length} ຄຳຖາມ</span>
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

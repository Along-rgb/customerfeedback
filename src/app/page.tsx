import Link from 'next/link';
import { Topbar } from '@/components/layout/Topbar';
import { lo } from '@/lib/i18n/lo';

export default function HomePage() {
  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main">
        <section className="text-center py-6">
          <h1 style={{ fontSize: '2.75rem', marginBottom: '0.5rem' }}>ແບບຟອມສອບຖາມ ຄວາມເພິ່ງພໍໃຈ ຂອງ ລູກຄ້າຕໍ່ການບໍລິການ ຂອງ ລັດວິສາຫະກິດໄຟຟ້າລາວ</h1>
          <p style={{ color: 'var(--color-muted)', fontSize: '1.1rem' }}>{lo.app.tagline}</p>
          <div className="flex justify-content-center gap-3 mt-4">
            <Link href="/forms/new">
              <button className="p-button p-component" style={{ padding: '0.75rem 1.5rem' }}>
                <i className="pi pi-plus mr-2" /> {lo.nav.newForm}
              </button>
            </Link>
            <Link href="/forms">
              <button className="p-button p-component p-button-outlined" style={{ padding: '0.75rem 1.5rem' }}>
                <i className="pi pi-list mr-2" /> {lo.nav.forms}
              </button>
            </Link>
          </div>
        </section>

        <section className="grid mt-5">
          {[
            { icon: 'pi-pencil', title: 'Form Builder', desc: 'ສ້າງແບບຟອມດ້ວຍ drag-and-drop' },
            { icon: 'pi-share-alt', title: 'Form Responder', desc: 'ແບ່ງປັນ link ສາທາລະນະ' },
            { icon: 'pi-chart-bar', title: 'Analytics', desc: 'ເບິ່ງ insights ແບບ real-time' },
          ].map((f) => (
            <div key={f.title} className="col-12 md:col-4">
              <div className="card-surface h-full">
                <i className={`pi ${f.icon}`} style={{ fontSize: '2rem', color: 'var(--color-primary)' }} />
                <h3 style={{ marginTop: '0.75rem' }}>{f.title}</h3>
                <p style={{ color: 'var(--color-muted)' }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

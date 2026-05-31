import Link from 'next/link';
import { lo } from '@/lib/i18n/lo';

interface Props {
  params: Promise<{ formId: string }>;
}

export default async function ThanksPage({ params }: Props) {
  const { formId } = await params;
  return (
    <div className="app-main text-center" style={{ minHeight: '100vh', paddingTop: '4rem', background: 'rgba(229, 231, 235, 0.6)' }}>
      <div className="card-surface" style={{ maxWidth: 700, margin: '0 auto', padding: '2rem 2rem 1.5rem', borderTop: '6px solid var(--color-primary)' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <i className="pi pi-check-circle" style={{ fontSize: '3.5rem', color: 'var(--color-primary)' }} />
        </div>
        <h1 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '2rem' }}>ແບບສອບຖາມ EDL Survey</h1>
        <p style={{ color: 'var(--color-muted)', fontSize: '1rem', lineHeight: 1.75, marginBottom: '2rem', display: 'inline-flex', alignItems: 'center' }}>
          ທ່ານໄດ້ສົ່ງຄຳຕອບແບບສອບຖາມສຳເລັດແລ້ວ ຂອບໃຈ
          <span style={{ marginLeft: 8, display: 'inline-flex', alignItems: 'center' }}>
            <i className="pi pi-heart" style={{ color: '#268ddc', marginRight: 4 }} />
            <i className="pi pi-heart" style={{ color: '#268ddc', marginRight: 4 }} />
            <i className="pi pi-heart" style={{ color: '#268ddc' }} />
          </span>
        </p>
        <Link href={`/f/${formId}`}>
          <button type="button" className="p-button p-component p-button-outlined" style={{ minWidth: 220, marginBottom: '1rem' }}>
            ສ້າງການຕອບເລີ່ມໃໝ່
          </button>
        </Link>
      </div>

      <div style={{ marginTop: '2rem', color: 'var(--color-muted)', fontSize: '0.95rem' }}>
        <p style={{ marginBottom: '0.5rem' }}>
          ບໍ່ມີການສ້າງ ຫຼື ຮັບຮອງຈາກ EDL Survey
        </p>
        <p style={{ marginTop: 0, fontWeight: 700 }}>EDL Survey</p>
      </div>
    </div>
  );
}

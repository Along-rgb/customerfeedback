'use client';

import Link from 'next/link';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from 'primereact/button';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useSurveyDetail } from '../hooks/useSurveyDetail';

function decodeHtml(html: string): string {
  const el = document.createElement('textarea');
  el.innerHTML = html;
  return el.value;
}

export function SurveyDetailClient() {
  const {
    formId,
    survey,
    loading,
    copied,
    qrRef,
    publicUrl,
    handleDownloadQR,
    handleCopy,
  } = useSurveyDetail();

  if (loading) {
    return (
      <DashboardLayout>
        <main className="app-main flex justify-content-center py-5" style={{ flex: 1 }}>
          <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
        </main>
      </DashboardLayout>
    );
  }

  if (!survey) {
    return (
      <DashboardLayout>
        <main className="app-main" style={{ flex: 1 }}>
          <div className="card-surface text-center">
            <p>ບໍ່ພົບແບບສຳຫຼວດ</p>
            <Link href="/settings/surveys">
              <Button label="ກັບຄືນ" icon="pi pi-arrow-left" className="mt-3" outlined />
            </Link>
          </div>
        </main>
      </DashboardLayout>
    );
  }

  const totalQuestions = survey.sections.reduce((sum, sec) => sum + sec.questions.length, 0);

  return (
    <DashboardLayout>
      <main className="app-main" style={{ flex: 1 }}>
        <div className="flex justify-content-between align-items-center mb-3">
          <div>
            <h1 style={{ marginBottom: 4 }}>{decodeHtml(survey.title)}</h1>
            <p style={{ color: 'var(--color-muted)', margin: 0 }}>ແບ່ງປັນແບບສຳຫຼວດ</p>
          </div>
          <div className="flex gap-2">
            <Link href="/settings/surveys">
              <Button label="ຍ້ອນກັບ" icon="pi pi-arrow-left" outlined />
            </Link>
            <Link href={`/settings/surveys/${formId}/edit`}>
              <Button label="ແກ້ໄຂ" icon="pi pi-pencil" outlined />
            </Link>
            <Link href={`/settings/surveys/${formId}/responses`}>
              <Button label="ຄຳຕອບ" icon="pi pi-chart-bar" outlined />
            </Link>
          </div>
        </div>

        <div className="grid">
          <div className="col-12 md:col-4">
            <div className="card-surface">
              <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ສະຖານະ</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: 4 }}>
                {survey.isActive ? 'ເປີດໃຊ້ງານ' : 'ປິດ'}
              </div>
            </div>
          </div>
          <div className="col-12 md:col-4">
            <div className="card-surface">
              <div style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>ຈຳນວນຄຳຖາມ</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: 4 }}>{totalQuestions}</div>
            </div>
          </div>
        </div>

        <div className="card-surface mt-3">
          <h3 style={{ marginTop: 0 }}>ລິ້ງສາທາລະນະ</h3>
          <p style={{ color: 'var(--color-muted)' }}>ສົ່ງລິ້ງນີ້ໃຫ້ຜູ້ໃຊ້ເພື່ອຕອບແບບສຳຫຼວດໂດຍບໍ່ຕ້ອງເຂົ້າສູ່ລະບົບ</p>

          <div className="flex gap-2 mt-3">
            <input
              readOnly
              value={publicUrl}
              className="p-inputtext p-component w-full"
              style={{ fontFamily: 'monospace' }}
            />
            <Button
              label={copied ? 'ສຳເນົາແລ້ວ!' : 'ສຳເນົາ'}
              icon={copied ? 'pi pi-check' : 'pi pi-copy'}
              onClick={handleCopy}
              className={copied ? 'p-button-success' : ''}
            />
          </div>

          <div className="flex flex-column align-items-center mt-4">
            <div
              className="p-3"
              style={{
                background: '#fff',
                borderRadius: 12,
                border: '1px solid var(--surface-border)',
              }}
            >
              <QRCodeCanvas
                value={publicUrl}
                size={600}
                style={{ width: 200, height: 200 }}
                ref={qrRef as unknown as React.Ref<HTMLCanvasElement>}
              />
            </div>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem', marginTop: 12 }}>
              ສະແກນ QR Code ເພື່ອເຂົ້າແບບສຳຫຼວດ
            </p>
            <Button
              label="ດາວໂຫຼດ QR Code"
              icon="pi pi-download"
              className="mt-2"
              outlined
              onClick={handleDownloadQR}
            />
          </div>
        </div>
      </main>
    </DashboardLayout>
  );
}

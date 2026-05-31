'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { BuilderCanvas } from '@/features/form-builder/components/BuilderCanvas';
import type { CustomerInfoData } from '@/features/form-builder/components/CustomerInfoReadonly';
import { useEditForm } from '../hooks/useEditForm';

export function EditFormClient() {
  const { initial, loading } = useEditForm();

  const customerInfo: CustomerInfoData | null = null;

  return (
    <DashboardLayout>
      <main style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
        {loading ? (
          <div className="flex align-items-center justify-content-center" style={{ minHeight: 400 }}>
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }} />
          </div>
        ) : (
          <BuilderCanvas initial={initial} customerInfo={customerInfo} />
        )}
      </main>
    </DashboardLayout>
  );
}

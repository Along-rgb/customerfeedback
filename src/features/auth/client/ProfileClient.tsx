'use client';

import { Topbar } from '@/components/layout/Topbar';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { lo } from '@/lib/i18n/lo';
import { useProfile } from '../hooks/useProfile';

export function ProfileClient() {
  const { name, setName, email, setEmail, loading, handleSubmit } = useProfile();

  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main flex justify-content-center align-items-start" style={{ paddingTop: '3rem' }}>
        <div className="card-surface" style={{ width: '100%', maxWidth: 480, padding: '2rem' }}>
          <h2 className="mb-4">{lo.user.profile}</h2>
          <form onSubmit={handleSubmit} className="flex flex-column gap-3">
            <div className="flex flex-column gap-1">
              <label htmlFor="name" style={{ fontWeight: 600 }}>ຊື່</label>
              <InputText id="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full" />
            </div>
            <div className="flex flex-column gap-1">
              <label htmlFor="email" style={{ fontWeight: 600 }}>ອີເມວ</label>
              <InputText id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full" />
            </div>
            <Button type="submit" label="ບັນທຶກ" icon="pi pi-save" loading={loading} className="w-full mt-2" />
          </form>
        </div>
      </main>
    </div>
  );
}

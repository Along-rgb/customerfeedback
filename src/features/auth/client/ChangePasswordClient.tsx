'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import { lo } from '@/lib/i18n/lo';
import { authApiService } from '@/features/auth/services/auth.service';
import { useToast } from '@/lib/toast/toast-context';

export function ChangePasswordClient() {
  const router = useRouter();
  const toast = useToast();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('ລະຫັດຜ່ານໃໝ່ບໍ່ກົງກັນ');
      return;
    }

    if (newPassword.length < 6) {
      setError('ລະຫັດຜ່ານໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ');
      return;
    }

    setLoading(true);
    try {
      await authApiService.changePassword({ oldPassword, newPassword });
      toast?.show({ severity: 'success', summary: 'ປ່ຽນລະຫັດຜ່ານສຳເລັດ', life: 2000 });
      router.push('/');
    } catch (err: unknown) {
      const apiErr = err as { status?: number; message?: string; body?: { message?: string; error?: string } };
      const msg = apiErr?.body?.message ?? apiErr?.body?.error ?? apiErr?.message ?? 'ປ່ຽນລະຫັດຜ່ານບໍ່ສຳເລັດ';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const renderPasswordField = (
    id: string,
    label: string,
    value: string,
    setValue: (v: string) => void,
    show: boolean,
    setShow: (v: boolean) => void
  ) => (
    <div className="flex flex-column gap-1">
      <label htmlFor={id} style={{ fontWeight: 600 }}>{label}</label>
      <IconField iconPosition="right" className="w-full">
        <InputIcon
          className={show ? 'pi pi-eye-slash' : 'pi pi-eye'}
          onClick={() => setShow(!show)}
          style={{ cursor: 'pointer' }}
        />
        <InputText
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full"
          required
        />
      </IconField>
    </div>
  );

  return (
    <div className="app-shell">
      <Topbar />
      <main className="app-main flex justify-content-center align-items-start" style={{ paddingTop: '3rem' }}>
        <div className="card-surface" style={{ width: '100%', maxWidth: 480, padding: '2rem' }}>
          <h2 className="mb-4">{lo.user.changePassword}</h2>
          <form onSubmit={handleSubmit} className="flex flex-column gap-3">
            {renderPasswordField('oldPassword', 'ລະຫັດຜ່ານປັດຈຸບັນ', oldPassword, setOldPassword, showCurrent, setShowCurrent)}
            {renderPasswordField('newPassword', 'ລະຫັດຜ່ານໃໝ່', newPassword, setNewPassword, showNew, setShowNew)}
            {renderPasswordField('confirmPassword', 'ຢືນຢັນລະຫັດຜ່ານໃໝ່', confirmPassword, setConfirmPassword, showConfirm, setShowConfirm)}
            {error && <small className="p-error">{error}</small>}
            <Button type="submit" label="ບັນທຶກ" icon="pi pi-save" loading={loading} className="w-full mt-2" />
          </form>
        </div>
      </main>
    </div>
  );
}

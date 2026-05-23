'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Topbar } from '@/components/layout/Topbar';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import { lo } from '@/lib/i18n/lo';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/');
    }, 800);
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
            {renderPasswordField('currentPassword', 'ລະຫັດຜ່ານປັດຈຸບັນ', currentPassword, setCurrentPassword, showCurrent, setShowCurrent)}
            {renderPasswordField('newPassword', 'ລະຫັດຜ່ານໃໝ່', newPassword, setNewPassword, showNew, setShowNew)}
            {renderPasswordField('confirmPassword', 'ຢືນຢັນລະຫັດຜ່ານໃໝ່', confirmPassword, setConfirmPassword, showConfirm, setShowConfirm)}
            <Button type="submit" label="ບັນທຶກ" icon="pi pi-save" loading={loading} className="w-full mt-2" />
          </form>
        </div>
      </main>
    </div>
  );
}

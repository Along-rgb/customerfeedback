'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import { lo } from '@/lib/i18n/lo';
import { getAuthToken, setAuthToken, setAuthUser } from '@/lib/auth';
import { authApiService } from '@/lib/api/auth.service';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getAuthToken()) {
      router.replace('/');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const trimmedUsername = username.trim();

    if (!trimmedUsername && !password) {
      setError('email ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງກະລຸນາປ້ອນໃຫມ່');
      setLoading(false);
      return;
    }
    if (!trimmedUsername) {
      setError('ກະລຸນາປ້ອນ email');
      setLoading(false);
      return;
    }
    if (!password) {
      setError('ກະລຸນາປ້ອນລະຫັດຜ່ານ');
      setLoading(false);
      return;
    }

    try {
      const result = await authApiService.login({ email: trimmedUsername, password });

      if (!result.access_token) {
        throw new Error('email ຫຼື ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງກະລຸນາປ້ອນໃຫມ່');
      }

      setAuthToken(result.access_token);
      setAuthUser(result.user);
      // eslint-disable-next-line no-console
      console.log('[Login] cookie:', document.cookie.includes('edi_access_token'), 'role:', result.user?.role);
      router.push('/');
    } catch (err) {
      setError('ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ, ກະລຸນາລອງໃໝ່ອີກຄັ້ງ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex align-items-center justify-content-center"
      style={{
        minHeight: '100vh',
        backgroundImage: 'url(/images/background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div
        className="card-surface flex flex-column align-items-center"
        style={{ width: '100%', maxWidth: 420, padding: '2.5rem 2rem' }}
      >
        <img src="/images/logosurvery1.png" alt="EDL Survey" width={150} height={150} />
        <h2 style={{ marginTop: '0.125rem', marginBottom: '0.25rem' }}>ສຳຫຼວດ ແລະ ປະເມີນຜົນ</h2>
        <p style={{ color: 'var(--color-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
          {lo.login.title}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-column gap-3 w-full">
          <div className="flex flex-column gap-1">
            <label htmlFor="username" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {lo.login.username}
            </label>
            <InputText
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={lo.login.username}
              className="w-full"
              required
              onInvalid={(e) => (e.target as HTMLInputElement).setCustomValidity('ກະລຸນາປ້ອນ email')}
              onInput={(e) => (e.target as HTMLInputElement).setCustomValidity('')}
            />
          </div>

          <div className="flex flex-column gap-1">
            <label htmlFor="password" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {lo.login.password}
            </label>
            <IconField iconPosition="right" className="w-full">
              <InputText
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lo.login.password}
                className="w-full"
                required
                onInvalid={(e) => e.currentTarget.setCustomValidity('ກະລຸນາປ້ອນລະຫັດຜ່ານ')}
                onInput={(e) => e.currentTarget.setCustomValidity('')}
              />
              <InputIcon
                className={`cursor-pointer pi ${showPassword ? 'pi-eye-slash' : 'pi-eye'}`}
                onClick={() => setShowPassword(!showPassword)}
              />
            </IconField>
          </div>
          {error && (
            <div className="p-error" style={{ marginTop: '0.5rem', fontSize: '0.95rem' }}>
              {error}
            </div>
          )}
          <Button
            type="submit"
            label={lo.login.submit}
            icon="pi pi-sign-in"
            loading={loading}
            className="w-full mt-2"
          />
        </form>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import { lo } from '@/lib/i18n/lo';
import { getAuthToken, setAuthToken, setAuthUser } from '@/lib/auth';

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

    try {
      const response = await fetch('/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password }),
      });

      const result = await response.json();

      if (!response.ok || !result) {
        throw new Error(result?.error ?? lo.login.invalidCredentials);
      }

      const token = result.access_token ?? result.token;
      if (!token) {
        throw new Error(lo.login.invalidCredentials);
      }

      setAuthToken(token);
      setAuthUser(result.user);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : lo.login.invalidCredentials);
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
      <Image src="/images/logosurvery1.png" alt="EDL Survey" width={150} height={150} priority />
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
            />
          </div>

          <div className="flex flex-column gap-1">
            <label htmlFor="password" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {lo.login.password}
            </label>
            <IconField iconPosition="right" className="w-full">
              <InputIcon
                className={showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'}
                onClick={() => setShowPassword(!showPassword)}
                style={{ cursor: 'pointer' }}
              />
              <InputText
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lo.login.password}
                className="w-full"
                required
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

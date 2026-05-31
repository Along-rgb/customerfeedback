'use client';

import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { lo } from '@/lib/i18n/lo';
import { useLogin } from '../hooks/useLogin';

export function LoginClient() {
  const {
    username,
    setUsername,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    loading,
    error,
    handleSubmit,
  } = useLogin();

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
        className="flex flex-column align-items-center"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '2.5rem 2rem',
          backgroundColor: 'rgba(255, 255, 255, 0.45)',
          backdropFilter: 'blur(16px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(16px) saturate(1.2)',
          borderRadius: '1.25rem',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.45)',
        }}
      >
        <img
          src="/images/background1.png"
          alt="EDL Survey"
          width={200}
          height={200}
          style={{ marginBottom: '-0.25rem', objectFit: 'contain' }}
        />
        <h2 style={{ marginTop: 0, marginBottom: '1.25rem' }}>ສຳຫຼວດ ແລະ ປະເມີນຜົນ</h2>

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
          <div className="flex align-items-center gap-2">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(!!e.checked)}
            />
            <label htmlFor="rememberMe" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
              {lo.login.rememberMe}
            </label>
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
        <p style={{ color: 'var(--color-muted)', marginTop: '1.5rem', fontSize: '0.95rem' }}>
          {lo.login.title}
        </p>
      </div>
    </div>
  );
}

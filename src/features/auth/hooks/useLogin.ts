 'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { setAuthToken, setAuthUser } from '@/lib/auth';
import { useToast } from '@/lib/toast/toast-context';
import { authApiService } from '@/features/auth/services/auth.service';

export function useLogin() {
  const router = useRouter();
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedUsername = localStorage.getItem('edl_remember_username');
      const savedPassword = localStorage.getItem('edl_remember_password');
      if (savedUsername && savedPassword) {
        setUsername(savedUsername);
        setPassword(savedPassword);
        setRememberMe(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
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
        if (rememberMe) {
          localStorage.setItem('edl_remember_username', trimmedUsername);
          localStorage.setItem('edl_remember_password', password);
        } else {
          localStorage.removeItem('edl_remember_username');
          localStorage.removeItem('edl_remember_password');
        }
        toast?.show({ severity: 'success', summary: 'ເຂົ້າສູ່ລະບົບສຳເລັດ', life: 3000 });
        const redirectPath = result.user.role === 'SUPER_ADMIN' ? '/All' : '/';
        router.push(redirectPath);
      } catch {
        setError('ລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ, ກະລຸນາລອງໃໝ່ອີກຄັ້ງ');
      } finally {
        setLoading(false);
      }
    },
    [username, password, rememberMe, router, toast]
  );

  return {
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
  };
}

'use client';

import { useState } from 'react';

export function useProfile() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  };

  return {
    name,
    setName,
    email,
    setEmail,
    loading,
    handleSubmit,
  };
}

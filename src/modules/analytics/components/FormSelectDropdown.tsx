'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dropdown } from 'primereact/dropdown';
import type { FormDefinition } from '@/types/form';

interface Props {
  forms: FormDefinition[];
}

export function FormSelectDropdown({ forms }: Props) {
  const router = useRouter();
  const [selectedForm, setSelectedForm] = useState<FormDefinition | null>(null);

  const hasForms = forms.length > 0;
  const options = forms.map((f) => ({
    label: f.meta.title,
    value: f.meta.id,
  }));

  return (
    <div className="card-surface" style={{ maxWidth: 480 }}>
      <label
        htmlFor="form-select"
        style={{
          display: 'block',
          fontWeight: 600,
          marginBottom: '0.5rem',
          color: 'var(--color-text)',
        }}
      >
        ເລືອກແບບຟອມທີ່ຈະວິເຄາະ
      </label>
      <Dropdown
        id="form-select"
        value={selectedForm?.meta.id ?? null}
        options={options}
        disabled={!hasForms}
        onChange={(e) => {
          const formId = e.value as string;
          const form = forms.find((f) => f.meta.id === formId) || null;
          setSelectedForm(form);
          if (formId) {
            router.push(`/forms/${formId}/responses`);
          }
        }}
        placeholder={hasForms ? 'ກະລຸນາເລືອກແບບຟອມ' : 'ຍັງບໍ່ມີແບບຟອມ'}
        className="w-full"
        style={{ width: '100%' }}
      />
      {!hasForms && (
        <small style={{ color: 'var(--color-muted)', marginTop: '0.5rem', display: 'block' }}>
          ກະລຸນາສ້າງແບບຟອມກ່ອນຈຶ່ງຈະສາມາດເລືອກໄດ້
        </small>
      )}
    </div>
  );
}

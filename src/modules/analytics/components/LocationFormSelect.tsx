'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Dropdown } from 'primereact/dropdown';
import type { FormDefinition } from '@/types/form';

interface Props {
  forms: FormDefinition[];
}

const LOCATIONS = [
  { label: 'ວຽງຈັນ', value: 'vientiane' },
  { label: 'ຫຼວງພະບາງ', value: 'luangprabang' },
  { label: 'ສະຫວັນນະເຂດ', value: 'savannakhet' },
  { label: 'ຈຳປາສັກ', value: 'champasak' },
  { label: 'ອຸດົມໄຊ', value: 'oudomxay' },
  { label: 'ບໍລິຄຳໄຊ', value: 'borikhamsai' },
];

export function LocationFormSelect({ forms }: Props) {
  const router = useRouter();
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);

  const hasForms = forms.length > 0;
  const formOptions = forms.map((f) => ({
    label: f.meta.title,
    value: f.meta.id,
  }));

  return (
    <div className="card-surface" style={{ maxWidth: 480 }}>
      <div style={{ marginBottom: '1rem' }}>
        <label
          htmlFor="location-select"
          style={{
            display: 'block',
            fontWeight: 600,
            marginBottom: '0.5rem',
            color: 'var(--color-text)',
          }}
        >
          ເລືອກສະຖານທີ່ວິເຄາະ 
        </label>
        <Dropdown
          id="location-select"
          value={selectedLocation}
          options={LOCATIONS}
          onChange={(e) => setSelectedLocation(e.value as string)}
          placeholder="ກະລຸນາເລືອກສະຖານທີ່"
          className="w-full"
          style={{ width: '100%' }}
        />
      </div>

      <div>
        <label
          htmlFor="form-select"
          style={{
            display: 'block',
            fontWeight: 600,
            marginBottom: '0.5rem',
            color: 'var(--color-text)',
          }}
        >
          ເລືອກຟອມ
        </label>
        <Dropdown
          id="form-select"
          value={selectedForm}
          options={formOptions}
          disabled={!hasForms}
          onChange={(e) => {
            const formId = e.value as string;
            setSelectedForm(formId);
            if (formId) {
              router.push(`/forms/${formId}/responses`);
            }
          }}
          placeholder={hasForms ? 'ກະລຸນາເລືອກຟອມ' : 'ຍັງບໍ່ມີຟອມ'}
          className="w-full"
          style={{ width: '100%' }}
        />
        {!hasForms && (
          <small style={{ color: 'var(--color-muted)', marginTop: '0.5rem', display: 'block' }}>
            ຍັງບໍ່ມີແບບຟອມ
          </small>
        )}
      </div>
    </div>
  );
}

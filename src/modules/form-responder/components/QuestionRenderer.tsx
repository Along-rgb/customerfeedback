'use client';

import { Controller, type Control } from 'react-hook-form';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { RadioButton } from 'primereact/radiobutton';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { FileUpload } from 'primereact/fileupload';
import { Slider } from 'primereact/slider';
import type { Question } from '@/types/form';

interface Props {
  question: Question;
  control: Control<Record<string, unknown>>;
}

export function QuestionRenderer({ question, control }: Props) {
  return (
    <div className="card-surface mb-3">
      <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.25rem' }}>
        {question.title}
        {question.required && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
      </label>
      {question.description && (
        <p style={{ color: 'var(--color-muted)', marginTop: 0, marginBottom: '0.75rem' }}>{question.description}</p>
      )}

      <Controller
        name={question.id}
        control={control}
        rules={{ required: question.required }}
        render={({ field, fieldState }) => {
          const err = fieldState.error;
          const errEl = err && (
            <small style={{ color: '#ef4444' }}>ກະລຸນາຕອບຄຳຖາມນີ້</small>
          );

          switch (question.type) {
            case 'short_text':
              return (
                <>
                  <InputText {...field} value={(field.value as string) ?? ''} className="w-full" maxLength={question.maxLength} />
                  {errEl}
                </>
              );
            case 'long_text':
              return (
                <>
                  <InputTextarea {...field} value={(field.value as string) ?? ''} rows={4} className="w-full" autoResize />
                  {errEl}
                </>
              );
            case 'multiple_choice':
              return (
                <div className="flex flex-column gap-2">
                  {question.options.map((o) => (
                    <div key={o.id} className="flex align-items-center gap-2">
                      <RadioButton inputId={o.id} name={question.id} value={o.value} checked={field.value === o.value} onChange={(e) => field.onChange(e.value)} />
                      <label htmlFor={o.id}>{o.label}</label>
                    </div>
                  ))}
                  {errEl}
                </div>
              );
            case 'checkbox': {
              const arr = Array.isArray(field.value) ? (field.value as string[]) : [];
              return (
                <div className="flex flex-column gap-2">
                  {question.options.map((o) => (
                    <div key={o.id} className="flex align-items-center gap-2">
                      <Checkbox
                        inputId={o.id}
                        value={o.value}
                        checked={arr.includes(o.value)}
                        onChange={(e) => {
                          const next = e.checked ? [...arr, o.value] : arr.filter((v) => v !== o.value);
                          field.onChange(next);
                        }}
                      />
                      <label htmlFor={o.id}>{o.label}</label>
                    </div>
                  ))}
                  {errEl}
                </div>
              );
            }
            case 'dropdown':
              return (
                <>
                  <Dropdown
                    value={field.value}
                    onChange={(e) => field.onChange(e.value)}
                    options={question.options.map((o) => ({ label: o.label, value: o.value }))}
                    placeholder="ເລືອກ..."
                    className="w-full"
                  />
                  {errEl}
                </>
              );
            case 'linear_scale': {
              const val = typeof field.value === 'number' ? field.value : question.min;
              return (
                <div>
                  <div className="flex justify-content-between mb-2" style={{ color: 'var(--color-muted)' }}>
                    <span>{question.minLabel ?? question.min}</span>
                    <strong style={{ color: 'var(--color-primary)' }}>{val}</strong>
                    <span>{question.maxLabel ?? question.max}</span>
                  </div>
                  <Slider value={val} min={question.min} max={question.max} onChange={(e) => field.onChange(e.value)} />
                  {errEl}
                </div>
              );
            }
            case 'date':
              return (
                <>
                  <Calendar value={field.value as Date | null} onChange={(e) => field.onChange(e.value)} dateFormat="dd/mm/yy" showIcon className="w-full" />
                  {errEl}
                </>
              );
            case 'file':
              return (
                <>
                  <FileUpload mode="basic" auto chooseLabel="ເລືອກໄຟລ໌" onSelect={(e) => field.onChange(e.files?.[0]?.name)} />
                  {errEl}
                </>
              );
            case 'image':
              return (
                <>
                  {question.image && (
                    <img src={question.image} alt="" style={{ maxWidth: '100%', borderRadius: 8 }} />
                  )}
                </>
              );
          }
        }}
      />
    </div>
  );
}

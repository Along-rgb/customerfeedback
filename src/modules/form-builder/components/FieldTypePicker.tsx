'use client';

import { Button } from 'primereact/button';
import type { QuestionType } from '@/types/form';
import { lo } from '@/lib/i18n/lo';

const TYPES: { type: QuestionType; icon: string }[] = [
  { type: 'short_text', icon: 'pi-align-left' },
  { type: 'long_text', icon: 'pi-align-justify' },
  { type: 'multiple_choice', icon: 'pi-circle' },
  { type: 'checkbox', icon: 'pi-check-square' },
  { type: 'dropdown', icon: 'pi-chevron-down' },
  { type: 'linear_scale', icon: 'pi-sliders-h' },
  { type: 'date', icon: 'pi-calendar' },
  { type: 'file', icon: 'pi-paperclip' },
];

export function FieldTypePicker({ onPick }: { onPick: (t: QuestionType) => void }) {
  return (
    <div className="card-surface">
      <h4 style={{ marginTop: 0 }}>{lo.builder.addQuestion}</h4>
      <div className="flex flex-column gap-2">
        {TYPES.map(({ type, icon }) => (
          <Button
            key={type}
            label={lo.question[type]}
            icon={`pi ${icon}`}
            text
            size="small"
            className="justify-content-start"
            onClick={() => onPick(type)}
          />
        ))}
      </div>
    </div>
  );
}

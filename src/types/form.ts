export type QuestionType =
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'checkbox'
  | 'dropdown'
  | 'linear_scale'
  | 'date'
  | 'file'
  | 'image'
  | 'rating'
  | 'multiple_topic_table';

export interface Option {
  id: string;
  label: string;
  value: string;
  image?: string;
}

export type ImageAlign = 'left' | 'center' | 'right';

export interface BaseQuestion {
  id: string;
  title: string;
  description?: string;
  required: boolean;
  image?: string;
  imageAlign?: ImageAlign;
  imageCaption?: string;
}

export type Question =
  | (BaseQuestion & { type: 'short_text'; maxLength?: number })
  | (BaseQuestion & { type: 'long_text' })
  | (BaseQuestion & { type: 'multiple_choice'; options: Option[] })
  | (BaseQuestion & { type: 'checkbox'; options: Option[] })
  | (BaseQuestion & { type: 'dropdown'; options: Option[] })
  | (BaseQuestion & { type: 'linear_scale'; min: number; max: number; minLabel?: string; maxLabel?: string })
  | (BaseQuestion & { type: 'date' })
  | (BaseQuestion & { type: 'file'; accept?: string[] })
  | (BaseQuestion & { type: 'image' })
  | (BaseQuestion & { type: 'rating' })
  | (BaseQuestion & { type: 'multiple_topic_table'; rows: Option[]; columns: Option[] });

export interface Section {
  id: string;
  title: string;
  description?: string;
  headerImage?: string;
  questionIds: string[];
  collapsed?: boolean;
}

export interface FormMeta {
  id: string;
  title: string;
  description?: string;
  version: number;
  isPublished: boolean;
  ownerId?: string;
  regionId?: string | null;
  provinceId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FormDefinition {
  meta: FormMeta;
  questions: Question[];
  sections: Section[];
}

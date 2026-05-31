import { z } from 'zod';

const baseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  required: z.boolean(),
  image: z.string().optional(),
  imageAlign: z.enum(['left', 'center', 'right']).optional(),
  imageCaption: z.string().optional(),
});

const optionSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.string(),
  image: z.string().optional(),
});

export const questionSchema = z.discriminatedUnion('type', [
  baseSchema.extend({ type: z.literal('short_text'), maxLength: z.number().int().positive().optional() }),
  baseSchema.extend({ type: z.literal('long_text') }),
  baseSchema.extend({ type: z.literal('multiple_choice'), options: z.array(optionSchema).min(1) }),
  baseSchema.extend({ type: z.literal('checkbox'), options: z.array(optionSchema).min(1) }),
  baseSchema.extend({ type: z.literal('dropdown'), options: z.array(optionSchema).min(1) }),
  baseSchema.extend({
    type: z.literal('linear_scale'),
    min: z.number().int(),
    max: z.number().int(),
    minLabel: z.string().optional(),
    maxLabel: z.string().optional(),
  }),
  baseSchema.extend({ type: z.literal('date') }),
  baseSchema.extend({ type: z.literal('file'), accept: z.array(z.string()).optional() }),
  baseSchema.extend({
    type: z.literal('image'),
    image: z.string().optional(),
    imageAlign: z.enum(['left', 'center', 'right']).optional(),
    imageCaption: z.string().optional(),
  }),
  baseSchema.extend({ type: z.literal('rating') }),
  baseSchema.extend({
    type: z.literal('multiple_topic_table'),
    rows: z.array(optionSchema).min(1),
    columns: z.array(optionSchema).min(1),
  }),
]);

const sectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  headerImage: z.string().optional(),
  questionIds: z.array(z.string()),
  collapsed: z.boolean().optional(),
});

export const formDefinitionSchema = z.object({
  meta: z.object({
    id: z.string(),
    title: z.string().min(1),
    description: z.string().optional(),
    version: z.number().int().nonnegative(),
    isPublished: z.boolean(),
    ownerId: z.string().optional(),
    regionId: z.string().nullable().optional(),
    provinceId: z.string().nullable().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
  questions: z.array(questionSchema),
  sections: z.array(sectionSchema).optional(),
});

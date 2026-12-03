import { z } from 'zod';

export const submitQuestionSchema = z.object({
  asker_name: z.string().max(100).optional(),
  is_anonymous: z.boolean().default(true),
  question_text: z
    .string()
    .min(10, 'Question must be at least 10 characters long')
    .max(2000, 'Question is too long'),
});

export const answerQuestionSchema = z.object({
  answer_text_bn: z.string().min(3, 'Bangla answer is required'),
  answer_text_en: z.string().optional(),
  publish_now: z.boolean().default(true),
});

export const moderateStatusSchema = z.object({
  status: z.enum(['PENDING', 'ANSWERED', 'PUBLISHED', 'REJECTED']),
});
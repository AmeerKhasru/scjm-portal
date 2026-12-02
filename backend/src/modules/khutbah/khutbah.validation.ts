import { z } from 'zod';

export const createKhutbahSchema = z.object({
  khutbah_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  hijri_date_bn: z.string().optional(),
  hijri_date_en: z.string().optional(),
  khatib_name_bn: z.string().min(2, 'Khatib name (Bangla) is required'),
  khatib_name_en: z.string().min(2, 'Khatib name (English) is required'),
  topic_bn: z.string().min(3, 'Khutbah topic (Bangla) is required'),
  topic_en: z.string().min(3, 'Khutbah topic (English) is required'),
  summary_bn: z.string().optional(),
  summary_en: z.string().optional(),
  key_points_bn: z.array(z.string()).optional().default([]),
  key_points_en: z.array(z.string()).optional().default([]),
  status: z.enum(['UPCOMING', 'COMPLETED']).default('UPCOMING'),
});

export const updateKhutbahSchema = createKhutbahSchema.partial();
import { z } from 'zod';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createFundSchema = z.object({
  code: z
    .string()
    .min(2, 'Fund code is required')
    .max(30)
    .transform((val) => val.trim().toUpperCase()),
  name_bn: z.string().min(2, 'Bangla fund name is required'),
  name_en: z.string().min(2, 'English fund name is required'),
  description_bn: z.string().optional(),
  description_en: z.string().optional(),
});

export const createLedgerEntrySchema = z.object({
  fund_id: z.string().uuid('Valid fund ID is required'),
  entry_type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive('Amount must be greater than zero'),
  entry_date: z
    .string()
    .regex(dateRegex, 'Date must be YYYY-MM-DD')
    .optional(),
  category_bn: z.string().min(2, 'Bangla category is required'),
  category_en: z.string().min(2, 'English category is required'),
  note_bn: z.string().optional(),
  note_en: z.string().optional(),
  reference_no: z.string().max(100).optional(),
  donor_or_payee: z.string().max(150).optional(),
  is_public: z.boolean().default(true),
});
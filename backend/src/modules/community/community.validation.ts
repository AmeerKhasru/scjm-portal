import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

export const prayerScheduleSchema = z.object({
  effective_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
    .optional(),
  hijri_date_bn: z.string().min(2, 'Bangla Hijri date is required'),
  hijri_date_en: z.string().min(2, 'English Hijri date is required'),
  fajr_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  fajr_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  dhuhr_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  dhuhr_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  asr_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  asr_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  maghrib_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  maghrib_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  isha_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  isha_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  jummah_adhan: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  jummah_khutbah: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
  jummah_jamaat: z.string().regex(timeRegex, 'Invalid time format (HH:MM)'),
});

export const createEventSchema = z.object({
  title_bn: z.string().min(3, 'Bangla title is required'),
  title_en: z.string().min(3, 'English title is required'),
  description_bn: z.string().optional(),
  description_en: z.string().optional(),
  event_datetime: z.string().datetime({ offset: true }).or(z.string().min(10)),
  location_bn: z.string().optional(),
  location_en: z.string().optional(),
  is_published: z.boolean().default(true),
});

export const createNoticeSchema = z.object({
  title_bn: z.string().min(3, 'Bangla title is required'),
  title_en: z.string().min(3, 'English title is required'),
  body_bn: z.string().min(5, 'Bangla notice body is required'),
  body_en: z.string().min(5, 'English notice body is required'),
  is_urgent: z.boolean().default(false),
  expires_at: z.string().nullable().optional(),
});
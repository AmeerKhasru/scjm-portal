import { z } from 'zod';

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const createCampaignSchema = z.object({
  type: z.enum(['CHALLENGE', 'COMMUNITY_GOAL', 'AWARENESS']).default('CHALLENGE'),
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']).default('ACTIVE'),
  title_bn: z.string().min(3, 'Bangla title is required'),
  title_en: z.string().min(3, 'English title is required'),
  description_bn: z.string().min(5, 'Bangla description is required'),
  description_en: z.string().min(5, 'English description is required'),
  reward_note_bn: z.string().optional(),
  reward_note_en: z.string().optional(),
  target_days: z.number().int().min(1).max(365).default(40),
  start_date: z.string().regex(dateRegex, 'Start date must be YYYY-MM-DD'),
  end_date: z.string().regex(dateRegex, 'End date must be YYYY-MM-DD'),
});

export const updateCampaignStatusSchema = z.object({
  status: z.enum(['UPCOMING', 'ACTIVE', 'COMPLETED']),
  current_progress: z.number().int().min(0).optional(),
});

export const joinCampaignSchema = z.object({
  participant_name: z.string().min(2, 'Participant name is required'),
  age: z.number().int().min(4).max(120).optional(),
  guardian_phone: z.string().min(6).max(25).optional(),
});

export const checkinParticipantSchema = z.object({
  checkin_date: z
    .string()
    .regex(dateRegex, 'Date must be YYYY-MM-DD')
    .optional(),
});
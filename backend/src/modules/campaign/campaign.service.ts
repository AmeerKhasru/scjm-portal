import { z } from 'zod';
import { query, withTransaction } from '../../config/db.js';
import {
  createCampaignSchema,
  updateCampaignStatusSchema,
  joinCampaignSchema,
} from './campaign.validation.js';

type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
type UpdateCampaignInput = z.infer<typeof updateCampaignStatusSchema>;
type JoinCampaignInput = z.infer<typeof joinCampaignSchema>;

export const campaignService = {
  // ১. সব ক্যাম্পেইন তালিকা (অংশগ্রহণকারীর সংখ্যাসহ)
  async getAllCampaigns(status?: 'UPCOMING' | 'ACTIVE' | 'COMPLETED') {
    const params: unknown[] = [];
    let whereClause = '';

    if (status) {
      params.push(status);
      whereClause = 'WHERE c.status = $1';
    }

    const result = await query(
      `SELECT 
        c.*,
        COUNT(cp.id)::int AS participant_count
       FROM campaigns c
       LEFT JOIN campaign_participants cp ON cp.campaign_id = c.id
       ${whereClause}
       GROUP BY c.id
       ORDER BY 
         CASE c.status WHEN 'ACTIVE' THEN 1 WHEN 'UPCOMING' THEN 2 ELSE 3 END,
         c.start_date DESC`,
      params
    );

    return result.rows;
  },

  // ২. একটি ক্যাম্পেইনের বিস্তারিত ও লিডারবোর্ড
  async getCampaignDetails(campaignId: string) {
    const campaignResult = await query(
      'SELECT * FROM campaigns WHERE id = $1',
      [campaignId]
    );

    if (!campaignResult.rows[0]) {
      return null;
    }

    const participantsResult = await query(
      `SELECT id, participant_name, age, total_days_completed, created_at
       FROM campaign_participants
       WHERE campaign_id = $1
       ORDER BY total_days_completed DESC, created_at ASC`,
      [campaignId]
    );

    return {
      ...campaignResult.rows[0],
      participants: participantsResult.rows,
    };
  },

  // ৩. নতুন ক্যাম্পেইন তৈরি (ADMIN ও MODERATOR)
  async createCampaign(data: CreateCampaignInput, userId?: string) {
    const inserted = await query(
      `INSERT INTO campaigns (
        type, status, title_bn, title_en,
        description_bn, description_en,
        reward_note_bn, reward_note_en,
        target_days, start_date, end_date, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        data.type,
        data.status,
        data.title_bn,
        data.title_en,
        data.description_bn,
        data.description_en,
        data.reward_note_bn || null,
        data.reward_note_en || null,
        data.target_days,
        data.start_date,
        data.end_date,
        userId,
      ]
    );

    return inserted.rows[0];
  },

  // ৪. ক্যাম্পেইনের স্ট্যাটাস বা কমিউনিটি প্রোগ্রেস আপডেট
  async updateCampaign(campaignId: string, data: UpdateCampaignInput) {
    const existing = await query('SELECT * FROM campaigns WHERE id = $1', [
      campaignId,
    ]);
    if (!existing.rows[0]) return null;

    const current = existing.rows[0];

    const updated = await query(
      `UPDATE campaigns
       SET status = $1, current_progress = $2
       WHERE id = $3
       RETURNING *`,
      [
        data.status,
        data.current_progress ?? current.current_progress,
        campaignId,
      ]
    );

    return updated.rows[0];
  },

  // ৫. পাবলিক ক্যাম্পেইনে নাম নিবন্ধন (No Login Required)
  async joinCampaign(campaignId: string, data: JoinCampaignInput) {
    const campaign = await query(
      'SELECT id, status FROM campaigns WHERE id = $1',
      [campaignId]
    );

    if (!campaign.rows[0]) {
      return { error: 'NOT_FOUND' as const };
    }

    if (campaign.rows[0].status === 'COMPLETED') {
      return { error: 'COMPLETED' as const };
    }

    const inserted = await query(
      `INSERT INTO campaign_participants (
        campaign_id, participant_name, age, guardian_phone
      ) VALUES ($1, $2, $3, $4)
      RETURNING id, campaign_id, participant_name, age, total_days_completed, created_at`,
      [
        campaignId,
        data.participant_name.trim(),
        data.age ?? null,
        data.guardian_phone ?? null,
      ]
    );

    return { data: inserted.rows[0] };
  },

  // ৬. দৈনিক উপস্থিতি চেক-ইন (Transaction সহ, ডাবল চেক-ইন প্রতিরোধী)
  async markDailyCheckin(
    participantId: string,
    checkinDate?: string,
    markedBy?: string
  ) {
    return withTransaction(async (client) => {
      const participantRes = await client.query(
        'SELECT id, campaign_id, participant_name, total_days_completed FROM campaign_participants WHERE id = $1 FOR UPDATE',
        [participantId]
      );

      if (!participantRes.rows[0]) {
        return { error: 'PARTICIPANT_NOT_FOUND' as const };
      }

      const duplicateCheck = await client.query(
        `SELECT id FROM campaign_checkins
         WHERE participant_id = $1
           AND checkin_date = COALESCE($2::date, CURRENT_DATE)`,
        [participantId, checkinDate || null]
      );

      if (duplicateCheck.rows.length > 0) {
        return { error: 'ALREADY_CHECKED_IN' as const };
      }

      await client.query(
        `INSERT INTO campaign_checkins (participant_id, checkin_date, marked_by)
         VALUES ($1, COALESCE($2::date, CURRENT_DATE), $3)`,
        [participantId, checkinDate || null, markedBy]
      );

      const updatedParticipant = await client.query(
        `UPDATE campaign_participants
         SET total_days_completed = total_days_completed + 1
         WHERE id = $1
         RETURNING id, participant_name, total_days_completed`,
        [participantId]
      );

      return { data: updatedParticipant.rows[0] };
    });
  },
};
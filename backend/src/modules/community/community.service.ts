import { z } from 'zod';
import { query } from '../../config/db.js';
import {
  prayerScheduleSchema,
  createEventSchema,
  createNoticeSchema,
} from './community.validation.js';

type PrayerInput = z.infer<typeof prayerScheduleSchema>;
type EventInput = z.infer<typeof createEventSchema>;
type NoticeInput = z.infer<typeof createNoticeSchema>;

export const communityService = {
  // --- Prayer Schedule ---
  async getLatestPrayerSchedule() {
    const result = await query(
      `SELECT * FROM prayer_schedules
       ORDER BY effective_date DESC, updated_at DESC
       LIMIT 1`
    );
    return result.rows[0] || null;
  },

  async upsertPrayerSchedule(data: PrayerInput, userId?: string) {
    const inserted = await query(
      `INSERT INTO prayer_schedules (
        effective_date, hijri_date_bn, hijri_date_en,
        fajr_adhan, fajr_jamaat,
        dhuhr_adhan, dhuhr_jamaat,
        asr_adhan, asr_jamaat,
        maghrib_adhan, maghrib_jamaat,
        isha_adhan, isha_jamaat,
        jummah_adhan, jummah_khutbah, jummah_jamaat,
        updated_by
      ) VALUES (
        COALESCE($1::date, CURRENT_DATE), $2, $3,
        $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
      ) RETURNING *`,
      [
        data.effective_date || null,
        data.hijri_date_bn,
        data.hijri_date_en,
        data.fajr_adhan,
        data.fajr_jamaat,
        data.dhuhr_adhan,
        data.dhuhr_jamaat,
        data.asr_adhan,
        data.asr_jamaat,
        data.maghrib_adhan,
        data.maghrib_jamaat,
        data.isha_adhan,
        data.isha_jamaat,
        data.jummah_adhan,
        data.jummah_khutbah,
        data.jummah_jamaat,
        userId,
      ]
    );
    return inserted.rows[0];
  },

  // --- Mosque Events ---
  async getUpcomingEvents() {
    const result = await query(
      `SELECT * FROM mosque_events
       WHERE is_published = TRUE AND event_datetime >= NOW() - INTERVAL '6 hours'
       ORDER BY event_datetime ASC`
    );
    return result.rows;
  },

  async createEvent(data: EventInput, userId?: string) {
    const inserted = await query(
      `INSERT INTO mosque_events (
        title_bn, title_en, description_bn, description_en,
        event_datetime, location_bn, location_en, is_published, created_by
      ) VALUES (
        $1, $2, $3, $4, $5,
        COALESCE($6, 'সাদেক নগর কেন্দ্রীয় জামে মসজিদ'),
        COALESCE($7, 'Sadek Nagar Central Jame Mosque'),
        $8, $9
      ) RETURNING *`,
      [
        data.title_bn,
        data.title_en,
        data.description_bn || null,
        data.description_en || null,
        data.event_datetime,
        data.location_bn || null,
        data.location_en || null,
        data.is_published,
        userId,
      ]
    );
    return inserted.rows[0];
  },

  async deleteEvent(id: string) {
    const deleted = await query(
      'DELETE FROM mosque_events WHERE id = $1 RETURNING id',
      [id]
    );
    return Boolean(deleted.rows[0]);
  },

  // --- Notices ---
  async getActiveNotices() {
    const result = await query(
      `SELECT * FROM notices
       WHERE expires_at IS NULL OR expires_at > NOW()
       ORDER BY is_urgent DESC, created_at DESC`
    );
    return result.rows;
  },

  async createNotice(data: NoticeInput, userId?: string) {
    const inserted = await query(
      `INSERT INTO notices (
        title_bn, title_en, body_bn, body_en, is_urgent, expires_at, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        data.title_bn,
        data.title_en,
        data.body_bn,
        data.body_en,
        data.is_urgent,
        data.expires_at || null,
        userId,
      ]
    );
    return inserted.rows[0];
  },

  async deleteNotice(id: string) {
    const deleted = await query(
      'DELETE FROM notices WHERE id = $1 RETURNING id',
      [id]
    );
    return Boolean(deleted.rows[0]);
  },
};
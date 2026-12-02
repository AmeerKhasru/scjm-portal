import { query } from '../../config/db.js';
import { createKhutbahSchema, updateKhutbahSchema } from './khutbah.validation.js';
import { z } from 'zod';

type CreateKhutbahInput = z.infer<typeof createKhutbahSchema>;
type UpdateKhutbahInput = z.infer<typeof updateKhutbahSchema>;

export interface KhutbahArchiveFilter {
  date?: string;
  search?: string;
  status?: 'UPCOMING' | 'COMPLETED';
}

export const khutbahService = {
  async getDashboardHighlights() {
    const upcomingResult = await query(
      `SELECT * FROM jummah_khutbahs
       WHERE status = 'UPCOMING' AND khutbah_date >= CURRENT_DATE
       ORDER BY khutbah_date ASC
       LIMIT 1`
    );

    const lastCompletedResult = await query(
      `SELECT * FROM jummah_khutbahs
       WHERE status = 'COMPLETED'
       ORDER BY khutbah_date DESC
       LIMIT 1`
    );

    return {
      upcoming: upcomingResult.rows[0] || null,
      lastCompleted: lastCompletedResult.rows[0] || null,
    };
  },

  async getArchive(filter: KhutbahArchiveFilter) {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filter.date) {
      params.push(filter.date);
      conditions.push(`khutbah_date = $${params.length}`);
    }

    if (filter.status) {
      params.push(filter.status);
      conditions.push(`status = $${params.length}`);
    }

    if (filter.search && filter.search.trim()) {
      params.push(`%${filter.search.trim()}%`);
      const idx = params.length;
      conditions.push(
        `(topic_bn ILIKE $${idx} OR topic_en ILIKE $${idx} OR khatib_name_bn ILIKE $${idx} OR khatib_name_en ILIKE $${idx} OR summary_bn ILIKE $${idx} OR summary_en ILIKE $${idx})`
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT * FROM jummah_khutbahs
       ${whereClause}
       ORDER BY khutbah_date DESC`,
      params
    );

    return result.rows;
  },

  async getByIdOrDate(identifier: string) {
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(identifier);
    const result = await query(
      isDate
        ? 'SELECT * FROM jummah_khutbahs WHERE khutbah_date = $1'
        : 'SELECT * FROM jummah_khutbahs WHERE id = $1',
      [identifier]
    );

    return result.rows[0] || null;
  },

  async create(data: CreateKhutbahInput, userId?: string) {
    const existingDate = await query(
      'SELECT id FROM jummah_khutbahs WHERE khutbah_date = $1',
      [data.khutbah_date]
    );

    if (existingDate.rows.length > 0) {
      return { conflict: true as const };
    }

    const inserted = await query(
      `INSERT INTO jummah_khutbahs (
        khutbah_date, hijri_date_bn, hijri_date_en,
        khatib_name_bn, khatib_name_en,
        topic_bn, topic_en,
        summary_bn, summary_en,
        key_points_bn, key_points_en,
        status, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13)
      RETURNING *`,
      [
        data.khutbah_date,
        data.hijri_date_bn || null,
        data.hijri_date_en || null,
        data.khatib_name_bn,
        data.khatib_name_en,
        data.topic_bn,
        data.topic_en,
        data.summary_bn || null,
        data.summary_en || null,
        JSON.stringify(data.key_points_bn || []),
        JSON.stringify(data.key_points_en || []),
        data.status,
        userId,
      ]
    );

    return { conflict: false as const, data: inserted.rows[0] };
  },

  async update(id: string, updates: UpdateKhutbahInput, userId?: string) {
    const existing = await query('SELECT * FROM jummah_khutbahs WHERE id = $1', [id]);
    if (!existing.rows[0]) {
      return null;
    }

    const current = existing.rows[0];

    const updated = await query(
      `UPDATE jummah_khutbahs SET
        khutbah_date = $1,
        hijri_date_bn = $2,
        hijri_date_en = $3,
        khatib_name_bn = $4,
        khatib_name_en = $5,
        topic_bn = $6,
        topic_en = $7,
        summary_bn = $8,
        summary_en = $9,
        key_points_bn = $10::jsonb,
        key_points_en = $11::jsonb,
        status = $12,
        updated_by = $13,
        updated_at = NOW()
      WHERE id = $14
      RETURNING *`,
      [
        updates.khutbah_date ?? current.khutbah_date,
        updates.hijri_date_bn ?? current.hijri_date_bn,
        updates.hijri_date_en ?? current.hijri_date_en,
        updates.khatib_name_bn ?? current.khatib_name_bn,
        updates.khatib_name_en ?? current.khatib_name_en,
        updates.topic_bn ?? current.topic_bn,
        updates.topic_en ?? current.topic_en,
        updates.summary_bn ?? current.summary_bn,
        updates.summary_en ?? current.summary_en,
        JSON.stringify(updates.key_points_bn ?? current.key_points_bn),
        JSON.stringify(updates.key_points_en ?? current.key_points_en),
        updates.status ?? current.status,
        userId,
        id,
      ]
    );

    return updated.rows[0];
  },

  async remove(id: string) {
    const deleted = await query(
      'DELETE FROM jummah_khutbahs WHERE id = $1 RETURNING id',
      [id]
    );
    return Boolean(deleted.rows[0]);
  },
};
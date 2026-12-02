import { Request, Response } from 'express';
import { query } from '../../config/db.js';
import { createKhutbahSchema, updateKhutbahSchema } from './khutbah.validation.js';

// ১. পাবলিক ড্যাশবোর্ড হাইলাইট (আগামী জুমা + সর্বশেষ সম্পন্ন জুমার সামারি)
export const getDashboardKhutbahs = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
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

    res.json({
      success: true,
      data: {
        upcoming: upcomingResult.rows[0] || null,
        lastCompleted: lastCompletedResult.rows[0] || null,
      },
    });
  } catch (error) {
    console.error('GetDashboardKhutbahs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ২. তারিখ-ভিত্তিক সব জুমার খুতবার আর্কাইভ (Search ও Date Filter সহ)
export const getKhutbahArchive = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { date, search, status } = req.query;
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (date && typeof date === 'string') {
      params.push(date);
      conditions.push(`khutbah_date = $${params.length}`);
    }

    if (status && (status === 'UPCOMING' || status === 'COMPLETED')) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search && typeof search === 'string' && search.trim()) {
      params.push(`%${search.trim()}%`);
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

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error('GetKhutbahArchive error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ৩. নির্দিষ্ট তারিখের বা আইডির খুতবা বিস্তারিত দেখা
export const getKhutbahByIdOrDate = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { identifier } = req.params;
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(identifier);

    const result = await query(
      isDate
        ? 'SELECT * FROM jummah_khutbahs WHERE khutbah_date = $1'
        : 'SELECT * FROM jummah_khutbahs WHERE id = $1',
      [identifier]
    );

    if (!result.rows[0]) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('GetKhutbahByIdOrDate error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ৪. নতুন জুমার খুতবা তৈরি (ADMIN ও MODERATOR)
export const createKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = createKhutbahSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const data = parsed.data;

    const existingDate = await query(
      'SELECT id FROM jummah_khutbahs WHERE khutbah_date = $1',
      [data.khutbah_date]
    );

    if (existingDate.rows.length > 0) {
      res.status(409).json({
        success: false,
        message: 'A Jummah Khutbah entry already exists for this date',
      });
      return;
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
        req.user?.userId,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Jummah Khutbah saved successfully',
      data: inserted.rows[0],
    });
  } catch (error) {
    console.error('CreateKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ৫. খুতবা আপডেট বা জুমা শেষে লিখিত সারসংক্ষেপ যুক্ত করা (ADMIN ও MODERATOR)
export const updateKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const parsed = updateKhutbahSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const existing = await query('SELECT * FROM jummah_khutbahs WHERE id = $1', [id]);
    if (!existing.rows[0]) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    const current = existing.rows[0];
    const updates = parsed.data;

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
        req.user?.userId,
        id,
      ]
    );

    res.json({
      success: true,
      message: 'Jummah Khutbah updated successfully',
      data: updated.rows[0],
    });
  } catch (error) {
    console.error('UpdateKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ৬. খুতবা ডিলিট (শুধুমাত্র ADMIN)
export const deleteKhutbah = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const deleted = await query(
      'DELETE FROM jummah_khutbahs WHERE id = $1 RETURNING id',
      [id]
    );

    if (!deleted.rows[0]) {
      res.status(404).json({ success: false, message: 'Khutbah not found' });
      return;
    }

    res.json({ success: true, message: 'Khutbah deleted successfully' });
  } catch (error) {
    console.error('DeleteKhutbah error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
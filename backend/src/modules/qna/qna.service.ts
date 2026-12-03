import crypto from 'crypto';
import { z } from 'zod';
import { query } from '../../config/db.js';
import {
  submitQuestionSchema,
  answerQuestionSchema,
} from './qna.validation.js';

type SubmitQuestionInput = z.infer<typeof submitQuestionSchema>;
type AnswerQuestionInput = z.infer<typeof answerQuestionSchema>;

const generateTrackingCode = (): string => {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SCJM-${randomPart}`;
};

export const qnaService = {
  // ১. পাবলিক প্রশ্ন জমা (No Login Required)
  async submitQuestion(data: SubmitQuestionInput) {
    const trackingCode = generateTrackingCode();
    const displayName =
      data.is_anonymous || !data.asker_name?.trim()
        ? null
        : data.asker_name.trim();

    const inserted = await query(
      `INSERT INTO anonymous_questions (
        tracking_code, asker_name, is_anonymous, question_text, status
      ) VALUES ($1, $2, $3, $4, 'PENDING')
      RETURNING id, tracking_code, is_anonymous, question_text, status, created_at`,
      [trackingCode, displayName, data.is_anonymous, data.question_text.trim()]
    );

    return inserted.rows[0];
  },

  // ২. ট্র্যাকিং কোড দিয়ে প্রশ্নের অবস্থা ও উত্তর দেখা (Public)
  async trackByCode(trackingCode: string) {
    const result = await query(
      `SELECT 
        tracking_code,
        CASE WHEN is_anonymous THEN NULL ELSE asker_name END AS asker_name,
        is_anonymous,
        question_text,
        answer_text_bn,
        answer_text_en,
        status,
        created_at,
        answered_at
       FROM anonymous_questions
       WHERE tracking_code = $1`,
      [trackingCode.trim().toUpperCase()]
    );

    return result.rows[0] || null;
  },

  // ৩. পাবলিক ওয়েবসাইটে প্রকাশিত প্রশ্নোত্তর তালিকা (শুধু PUBLISHED)
  async getPublishedQuestions(search?: string) {
    const params: unknown[] = [];
    let searchClause = '';

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      searchClause = `AND (question_text ILIKE $1 OR answer_text_bn ILIKE $1 OR answer_text_en ILIKE $1)`;
    }

    const result = await query(
      `SELECT 
        id,
        tracking_code,
        CASE WHEN is_anonymous THEN NULL ELSE asker_name END AS asker_name,
        is_anonymous,
        question_text,
        answer_text_bn,
        answer_text_en,
        answered_at,
        created_at
       FROM anonymous_questions
       WHERE status = 'PUBLISHED' ${searchClause}
       ORDER BY answered_at DESC NULLS LAST, created_at DESC`,
      params
    );

    return result.rows;
  },

  // ৪. অ্যাডমিন ও মডারেটরদের জন্য সব প্রশ্ন (স্ট্যাটাস ফিল্টারসহ)
  async getAllForModeration(
    status?: 'PENDING' | 'ANSWERED' | 'PUBLISHED' | 'REJECTED'
  ) {
    const params: unknown[] = [];
    let whereClause = '';

    if (status) {
      params.push(status);
      whereClause = 'WHERE status = $1';
    }

    const result = await query(
      `SELECT * FROM anonymous_questions
       ${whereClause}
       ORDER BY 
         CASE status WHEN 'PENDING' THEN 1 WHEN 'ANSWERED' THEN 2 WHEN 'PUBLISHED' THEN 3 ELSE 4 END,
         created_at DESC`,
      params
    );

    return result.rows;
  },

  // ৫. প্রশ্নের উত্তর দেওয়া ও পাবলিশ করা (ADMIN ও MODERATOR)
  async answerQuestion(
    id: string,
    data: AnswerQuestionInput,
    userId?: string
  ) {
    const existing = await query(
      'SELECT id FROM anonymous_questions WHERE id = $1',
      [id]
    );
    if (!existing.rows[0]) return null;

    const nextStatus = data.publish_now ? 'PUBLISHED' : 'ANSWERED';

    const updated = await query(
      `UPDATE anonymous_questions
       SET 
         answer_text_bn = $1,
         answer_text_en = $2,
         status = $3,
         answered_by = $4,
         published_by = CASE WHEN $3 = 'PUBLISHED' THEN $4 ELSE published_by END,
         answered_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [
        data.answer_text_bn.trim(),
        data.answer_text_en?.trim() || null,
        nextStatus,
        userId,
        id,
      ]
    );

    return updated.rows[0];
  },

  // ৬. স্ট্যাটাস পরিবর্তন (যেমন: PUBLISHED বা REJECTED করা)
  async updateStatus(
    id: string,
    status: 'PENDING' | 'ANSWERED' | 'PUBLISHED' | 'REJECTED',
    userId?: string
  ) {
    const updated = await query(
      `UPDATE anonymous_questions
       SET 
         status = $1,
         published_by = CASE WHEN $1 = 'PUBLISHED' THEN $2 ELSE published_by END
       WHERE id = $3
       RETURNING *`,
      [status, userId, id]
    );

    return updated.rows[0] || null;
  },
};  
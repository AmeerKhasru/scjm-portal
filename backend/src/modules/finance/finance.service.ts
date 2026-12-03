import { z } from 'zod';
import { query, withTransaction } from '../../config/db.js';
import {
  createFundSchema,
  createLedgerEntrySchema,
} from './finance.validation.js';

type CreateFundInput = z.infer<typeof createFundSchema>;
type CreateLedgerInput = z.infer<typeof createLedgerEntrySchema>;

export interface LedgerFilter {
  fundId?: string;
  entryType?: 'INCOME' | 'EXPENSE';
  fromDate?: string;
  toDate?: string;
  includePrivate?: boolean;
}

export const financeService = {
  // ১. সব ফান্ড ও তাদের বর্তমান ব্যালেন্সের সারসংক্ষেপ
  async getFundsWithSummary() {
    const result = await query(
      `SELECT
        f.*,
        COALESCE(SUM(CASE WHEN l.entry_type = 'INCOME' THEN l.amount ELSE 0 END), 0)::numeric(14,2) AS total_income,
        COALESCE(SUM(CASE WHEN l.entry_type = 'EXPENSE' THEN l.amount ELSE 0 END), 0)::numeric(14,2) AS total_expense,
        (
          COALESCE(SUM(CASE WHEN l.entry_type = 'INCOME' THEN l.amount ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN l.entry_type = 'EXPENSE' THEN l.amount ELSE 0 END), 0)
        )::numeric(14,2) AS current_balance
       FROM finance_funds f
       LEFT JOIN finance_ledger l ON l.fund_id = f.id
       WHERE f.is_active = TRUE
       GROUP BY f.id
       ORDER BY f.created_at ASC`
    );

    const totalsResult = await query(
      `SELECT
        COALESCE(SUM(CASE WHEN entry_type = 'INCOME' THEN amount ELSE 0 END), 0)::numeric(14,2) AS grand_total_income,
        COALESCE(SUM(CASE WHEN entry_type = 'EXPENSE' THEN amount ELSE 0 END), 0)::numeric(14,2) AS grand_total_expense,
        (
          COALESCE(SUM(CASE WHEN entry_type = 'INCOME' THEN amount ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN entry_type = 'EXPENSE' THEN amount ELSE 0 END), 0)
        )::numeric(14,2) AS net_balance
       FROM finance_ledger`
    );

    return {
      funds: result.rows,
      totals: totalsResult.rows[0],
    };
  },

  // ২. নতুন ফান্ড তৈরি (ADMIN)
  async createFund(data: CreateFundInput, userId?: string) {
    const existing = await query(
      'SELECT id FROM finance_funds WHERE code = $1',
      [data.code]
    );
    if (existing.rows.length > 0) {
      return { conflict: true as const };
    }

    const inserted = await query(
      `INSERT INTO finance_funds (
        code, name_bn, name_en, description_bn, description_en, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        data.code,
        data.name_bn.trim(),
        data.name_en.trim(),
        data.description_bn?.trim() || null,
        data.description_en?.trim() || null,
        userId,
      ]
    );

    return { conflict: false as const, data: inserted.rows[0] };
  },

  // ৩. লেজার এন্ট্রি (জমা / খরচ) তালিকা ও ফিল্টার
  async getLedgerEntries(filter: LedgerFilter) {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!filter.includePrivate) {
      conditions.push(`l.is_public = TRUE`);
    }

    if (filter.fundId) {
      params.push(filter.fundId);
      conditions.push(`l.fund_id = $${params.length}`);
    }

    if (filter.entryType) {
      params.push(filter.entryType);
      conditions.push(`l.entry_type = $${params.length}`);
    }

    if (filter.fromDate) {
      params.push(filter.fromDate);
      conditions.push(`l.entry_date >= $${params.length}::date`);
    }

    if (filter.toDate) {
      params.push(filter.toDate);
      conditions.push(`l.entry_date <= $${params.length}::date`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT
        l.*,
        f.code AS fund_code,
        f.name_bn AS fund_name_bn,
        f.name_en AS fund_name_en
       FROM finance_ledger l
       JOIN finance_funds f ON f.id = l.fund_id
       ${whereClause}
       ORDER BY l.entry_date DESC, l.created_at DESC`,
      params
    );

    return result.rows;
  },

  // ৪. নতুন জমা বা খরচ এন্ট্রি তৈরি (Transaction সহ ফান্ড অস্তিত্ব যাচাই)
  async createLedgerEntry(data: CreateLedgerInput, userId?: string) {
    return withTransaction(async (client) => {
      const fundRes = await client.query(
        'SELECT id, is_active FROM finance_funds WHERE id = $1',
        [data.fund_id]
      );

      if (!fundRes.rows[0]) {
        return { error: 'FUND_NOT_FOUND' as const };
      }

      if (!fundRes.rows[0].is_active) {
        return { error: 'FUND_INACTIVE' as const };
      }

      const inserted = await client.query(
        `INSERT INTO finance_ledger (
          fund_id, entry_type, amount, entry_date,
          category_bn, category_en, note_bn, note_en,
          reference_no, donor_or_payee, is_public, created_by
        ) VALUES (
          $1, $2, $3, COALESCE($4::date, CURRENT_DATE),
          $5, $6, $7, $8, $9, $10, $11, $12
        ) RETURNING *`,
        [
          data.fund_id,
          data.entry_type,
          data.amount,
          data.entry_date || null,
          data.category_bn.trim(),
          data.category_en.trim(),
          data.note_bn?.trim() || null,
          data.note_en?.trim() || null,
          data.reference_no?.trim() || null,
          data.donor_or_payee?.trim() || null,
          data.is_public,
          userId,
        ]
      );

      return { data: inserted.rows[0] };
    });
  },

  // ৫. লেজার এন্ট্রি ডিলিট (শুধুমাত্র ADMIN)
  async deleteLedgerEntry(id: string) {
    const deleted = await query(
      'DELETE FROM finance_ledger WHERE id = $1 RETURNING id',
      [id]
    );
    return Boolean(deleted.rows[0]);
  },
};
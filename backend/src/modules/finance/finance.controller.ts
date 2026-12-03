import { Request, Response } from 'express';
import {
  createFundSchema,
  createLedgerEntrySchema,
} from './finance.validation.js';
import { financeService } from './finance.service.js';

export const getFinanceSummary = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const summary = await financeService.getFundsWithSummary();
    res.json({ success: true, data: summary });
  } catch (error) {
    console.error('GetFinanceSummary error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createFund = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = createFundSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await financeService.createFund(parsed.data, req.user?.userId);
    if (result.conflict) {
      res.status(409).json({
        success: false,
        message: 'A fund with this code already exists',
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Finance fund created successfully',
      data: result.data,
    });
  } catch (error) {
    console.error('CreateFund error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getLedgerEntries = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { fundId, entryType, fromDate, toDate } = req.query;
    const validType =
      entryType === 'INCOME' || entryType === 'EXPENSE' ? entryType : undefined;
    const isStaff = req.user?.role === 'ADMIN' || req.user?.role === 'MODERATOR';

    const entries = await financeService.getLedgerEntries({
      fundId: typeof fundId === 'string' ? fundId : undefined,
      entryType: validType,
      fromDate: typeof fromDate === 'string' ? fromDate : undefined,
      toDate: typeof toDate === 'string' ? toDate : undefined,
      includePrivate: isStaff,
    });

    res.json({ success: true, count: entries.length, data: entries });
  } catch (error) {
    console.error('GetLedgerEntries error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createLedgerEntry = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = createLedgerEntrySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await financeService.createLedgerEntry(
      parsed.data,
      req.user?.userId
    );

    if (result.error === 'FUND_NOT_FOUND') {
      res.status(404).json({ success: false, message: 'Fund not found' });
      return;
    }

    if (result.error === 'FUND_INACTIVE') {
      res.status(400).json({ success: false, message: 'Fund is inactive' });
      return;
    }

    res.status(201).json({
      success: true,
      message: 'Ledger entry recorded successfully',
      data: result.data,
    });
  } catch (error) {
    console.error('CreateLedgerEntry error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteLedgerEntry = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const deleted = await financeService.deleteLedgerEntry(id);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Ledger entry not found' });
      return;
    }

    res.json({ success: true, message: 'Ledger entry deleted successfully' });
  } catch (error) {
    console.error('DeleteLedgerEntry error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
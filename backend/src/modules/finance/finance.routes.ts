import { Router } from 'express';
import {
  getFinanceSummary,
  createFund,
  getLedgerEntries,
  createLedgerEntry,
  deleteLedgerEntry,
} from './finance.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

// Public routes (No login required - shows public funds & public ledger)
router.get('/summary', getFinanceSummary);
router.get('/ledger', getLedgerEntries);

// Protected routes (ADMIN & MODERATOR)
router.post('/funds', authenticate, authorizeRoles('ADMIN'), createFund);
router.post(
  '/ledger',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  createLedgerEntry
);
router.delete(
  '/ledger/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  deleteLedgerEntry
);

export default router;
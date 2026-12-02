import { Router } from 'express';
import {
  getDashboardKhutbahs,
  getKhutbahArchive,
  getKhutbahByIdOrDate,
  createKhutbah,
  updateKhutbah,
  deleteKhutbah,
} from './khutbah.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

// Public routes (No login required)
router.get('/dashboard-highlights', getDashboardKhutbahs);
router.get('/archive', getKhutbahArchive);
router.get('/:identifier', getKhutbahByIdOrDate);

// Protected routes (ADMIN & MODERATOR)
router.post('/', authenticate, authorizeRoles('ADMIN', 'MODERATOR'), createKhutbah);
router.patch('/:id', authenticate, authorizeRoles('ADMIN', 'MODERATOR'), updateKhutbah);
router.delete('/:id', authenticate, authorizeRoles('ADMIN'), deleteKhutbah);

export default router;
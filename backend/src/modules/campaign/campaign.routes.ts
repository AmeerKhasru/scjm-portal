import { Router } from 'express';
import {
  getCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  joinCampaign,
  checkinParticipant,
} from './campaign.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

// Public routes (No login required)
router.get('/', getCampaigns);
router.get('/:id', getCampaignById);
router.post('/:id/join', joinCampaign);

// Protected routes (ADMIN & MODERATOR)
router.post('/', authenticate, authorizeRoles('ADMIN', 'MODERATOR'), createCampaign);
router.patch('/:id', authenticate, authorizeRoles('ADMIN', 'MODERATOR'), updateCampaign);
router.post(
  '/participants/:participantId/checkin',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  checkinParticipant
);

export default router;
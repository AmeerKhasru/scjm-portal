import { Router } from 'express';
import {
  submitQuestion,
  trackQuestion,
  getPublishedQnA,
  getModerationQueue,
  answerQuestion,
  updateQuestionStatus,
} from './qna.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

// Public routes (No login required)
router.post('/', submitQuestion);
router.get('/published', getPublishedQnA);
router.get('/track/:trackingCode', trackQuestion);

// Protected routes (ADMIN & MODERATOR)
router.get(
  '/moderation',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  getModerationQueue
);
router.patch(
  '/:id/answer',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  answerQuestion
);
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  updateQuestionStatus
);

export default router;
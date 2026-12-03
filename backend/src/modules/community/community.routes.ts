import { Router } from 'express';
import {
  getPrayerSchedule,
  updatePrayerSchedule,
  getEvents,
  createEvent,
  deleteEvent,
  getNotices,
  createNotice,
  deleteNotice,
} from './community.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

// Prayer Schedule
router.get('/prayer-schedule', getPrayerSchedule);
router.post(
  '/prayer-schedule',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  updatePrayerSchedule
);

// Mosque Events
router.get('/events', getEvents);
router.post(
  '/events',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  createEvent
);
router.delete(
  '/events/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  deleteEvent
);

// Notice Board
router.get('/notices', getNotices);
router.post(
  '/notices',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  createNotice
);
router.delete(
  '/notices/:id',
  authenticate,
  authorizeRoles('ADMIN', 'MODERATOR'),
  deleteNotice
);

export default router;

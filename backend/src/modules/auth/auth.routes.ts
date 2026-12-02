import { Router } from 'express';
import { login, getMe, createStaff } from './auth.controller.js';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', login);
router.get('/me', authenticate, getMe);
router.post('/create-staff', authenticate, authorizeRoles('ADMIN'), createStaff);

export default router;
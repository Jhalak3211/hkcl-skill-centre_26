import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { loginAdmin, logoutAdmin, getAdminMe } from '../controllers/adminAuthController.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = Router();

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.ADMIN_LOGIN_MAX_ATTEMPTS) || 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

router.post('/login', loginLimiter, loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/me', requireAdminAuth, getAdminMe);

export default router;

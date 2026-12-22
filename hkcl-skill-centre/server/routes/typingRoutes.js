import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { listPublicPassages, listPublicFonts } from '../controllers/typingController.js';
import {
  consumeDemo,
  getDemoStatus,
  getStudentMe,
  loginStudent,
  logoutStudent,
  verifyTypingPass,
} from '../controllers/typingPassController.js';

const router = Router();

export const typingAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    valid: false,
    message: 'Too many login attempts. Please try again later.',
  },
});

export const demoConsumeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    allowed: false,
    message: 'Too many demo requests. Please try again later.',
  },
});

// Public content
router.get('/passages', listPublicPassages);
router.get('/fonts', listPublicFonts);

// Server-side daily free demo tracker
router.get('/demo/status', getDemoStatus);
router.post('/demo/consume', demoConsumeLimiter, consumeDemo);

// Student ID + Password authentication
router.post('/auth/login', typingAuthLimiter, loginStudent);
router.post('/auth/logout', logoutStudent);
router.get('/auth/me', getStudentMe);

// Legacy code verification
router.post('/passes/verify', typingAuthLimiter, verifyTypingPass);

export default router;

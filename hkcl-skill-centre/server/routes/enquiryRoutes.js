import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createEnquiry } from '../controllers/enquiryController.js';

const router = Router();

export const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: Number(process.env.ENQUIRY_RATE_LIMIT_MAX) || 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many enquiries submitted. Please try again later.',
  },
});

// Public enquiry submission (per-IP rate limited)
router.post('/', enquiryLimiter, createEnquiry);

export default router;

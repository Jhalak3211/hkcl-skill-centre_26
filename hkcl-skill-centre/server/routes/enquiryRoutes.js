import { Router } from 'express';
import { createEnquiry, listEnquiries } from '../controllers/enquiryController.js';
import { requireStaffAuth } from '../middleware/auth.js';

const router = Router();

// Public enquiry submission
router.post('/', createEnquiry);

// Protected staff enquiry listing
router.get('/', requireStaffAuth, listEnquiries);

export default router;

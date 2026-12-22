import { Router } from 'express';
import { getAdminStats } from '../controllers/adminEnquiryController.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);
router.get('/stats', getAdminStats);

export default router;

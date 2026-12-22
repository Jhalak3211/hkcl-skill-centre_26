import { Router } from 'express';
import {
  listAdminEnquiries,
  getAdminEnquiryById,
  updateAdminEnquiry,
  deleteAdminEnquiry,
} from '../controllers/adminEnquiryController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/', listAdminEnquiries);
router.get('/:id', getAdminEnquiryById);
router.patch('/:id', updateAdminEnquiry);
router.delete('/:id', requireRole('super_admin'), deleteAdminEnquiry);

export default router;

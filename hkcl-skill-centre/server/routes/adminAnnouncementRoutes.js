import { Router } from 'express';
import {
  listAdminAnnouncements,
  createAdminAnnouncement,
  updateAdminAnnouncement,
  deleteAdminAnnouncement,
} from '../controllers/adminAnnouncementController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/', listAdminAnnouncements);
router.post('/', createAdminAnnouncement);
router.put('/:id', updateAdminAnnouncement);
router.patch('/:id', updateAdminAnnouncement);
router.delete('/:id', requireRole('super_admin'), deleteAdminAnnouncement);

export default router;

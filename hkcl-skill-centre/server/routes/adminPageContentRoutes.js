import { Router } from 'express';
import {
  getAdminPage,
  upsertAdminPage,
  resetAdminPage,
} from '../controllers/pageContentController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();
router.use(requireAdminAuth);

router.get('/:slug', getAdminPage);
router.put('/:slug', upsertAdminPage);
router.delete('/:slug', requireRole('super_admin'), resetAdminPage);

export default router;

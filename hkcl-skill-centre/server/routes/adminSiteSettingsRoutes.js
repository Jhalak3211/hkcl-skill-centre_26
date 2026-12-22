import { Router } from 'express';
import {
  getAdminSettings,
  updateAdminSettings,
  uploadAdminSettingsMedia,
  resetAdminSettingsMedia,
} from '../controllers/siteSettingsController.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/', getAdminSettings);
router.put('/', updateAdminSettings);
router.post('/media', uploadAdminSettingsMedia);
router.delete('/media/:type', resetAdminSettingsMedia);

export default router;

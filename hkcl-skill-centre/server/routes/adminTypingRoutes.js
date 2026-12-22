import { Router } from 'express';
import {
  listAdminPassages,
  createAdminPassage,
  updateAdminPassage,
  deleteAdminPassage,
  listAdminFonts,
  createAdminFont,
  updateAdminFont,
  deleteAdminFont,
} from '../controllers/typingController.js';
import {
  listAdminPasses,
  createAdminPass,
  updateAdminPass,
  resetAdminPassPassword,
  deleteAdminPass,
} from '../controllers/typingPassController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();
router.use(requireAdminAuth);

router.get('/passages', listAdminPassages);
router.post('/passages', createAdminPassage);
router.put('/passages/:id', updateAdminPassage);
router.delete('/passages/:id', requireRole('super_admin'), deleteAdminPassage);

router.get('/fonts', listAdminFonts);
router.post('/fonts', createAdminFont);
router.put('/fonts/:id', updateAdminFont);
router.delete('/fonts/:id', requireRole('super_admin'), deleteAdminFont);

router.get('/passes', listAdminPasses);
router.post('/passes', createAdminPass);
router.post('/passes/:id/reset-password', resetAdminPassPassword);
router.put('/passes/:id', updateAdminPass);
router.delete('/passes/:id', requireRole('super_admin'), deleteAdminPass);

export default router;

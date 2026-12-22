import { Router } from 'express';
import { changeAdminPassword } from '../controllers/adminAuthController.js';
import { requireAdminAuth } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);
router.put('/password', changeAdminPassword);

export default router;

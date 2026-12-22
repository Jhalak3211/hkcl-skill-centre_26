import { Router } from 'express';
import { listAdmins, createAdmin, updateAdmin } from '../controllers/adminUserController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);
router.use(requireRole('super_admin'));

router.get('/', listAdmins);
router.post('/', createAdmin);
router.patch('/:id', updateAdmin);

export default router;

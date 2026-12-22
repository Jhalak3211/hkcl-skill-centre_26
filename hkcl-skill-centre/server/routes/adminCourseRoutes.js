import { Router } from 'express';
import {
  listAdminCourses,
  getAdminCourseById,
  createAdminCourse,
  updateAdminCourse,
  updateAdminCourseStatus,
  deleteAdminCourse,
} from '../controllers/adminCourseController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/', listAdminCourses);
router.get('/:id', getAdminCourseById);
router.post('/', createAdminCourse);
router.put('/:id', updateAdminCourse);
router.patch('/:id/status', updateAdminCourseStatus);
router.delete('/:id', requireRole('super_admin'), deleteAdminCourse);

export default router;

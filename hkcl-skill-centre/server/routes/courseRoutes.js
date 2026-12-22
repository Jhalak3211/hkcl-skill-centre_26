import { Router } from 'express';
import {
  listPublicCourses,
  getPublicCourseBySlug,
} from '../controllers/courseController.js';

const router = Router();

router.get('/', listPublicCourses);
router.get('/:slug', getPublicCourseBySlug);

export default router;

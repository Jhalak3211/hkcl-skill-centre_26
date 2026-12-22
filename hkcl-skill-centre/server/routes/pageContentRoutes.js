import { Router } from 'express';
import { getPublicPage } from '../controllers/pageContentController.js';

const router = Router();
router.get('/:slug', getPublicPage);
export default router;

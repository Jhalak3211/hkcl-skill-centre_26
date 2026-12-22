import { Router } from 'express';
import {
  listAdminGallery,
  uploadAdminGalleryImage,
  createAdminGalleryItem,
  updateAdminGalleryItem,
  deleteAdminGalleryItem,
} from '../controllers/galleryController.js';
import { requireAdminAuth, requireRole } from '../middleware/adminAuth.js';

const router = Router();
router.use(requireAdminAuth);

router.get('/', listAdminGallery);
router.post('/upload', uploadAdminGalleryImage);
router.post('/', createAdminGalleryItem);
router.put('/:id', updateAdminGalleryItem);
router.patch('/:id', updateAdminGalleryItem);
router.delete('/:id', requireRole('super_admin'), deleteAdminGalleryItem);

export default router;

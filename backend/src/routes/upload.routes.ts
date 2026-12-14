import { Router } from 'express';
import { uploadFile } from '../controllers/upload.controller';
import { upload } from '../middleware/upload.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Protected route (require authentication)
router.post('/', authenticate, upload.single('photo'), uploadFile);

export default router;


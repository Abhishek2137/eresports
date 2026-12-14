import { Router } from 'express';
import { login, logout, getMe } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/login', login);
router.post('/logout', logout);

// Protected routes (require authentication)
router.get('/me', authenticate, getMe);

export default router;


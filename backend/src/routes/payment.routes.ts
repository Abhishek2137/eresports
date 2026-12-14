import { Router } from 'express';
import {
  createPayment,
  getPaymentStatus,
  verifyPayment,
  exportPayments,
} from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/create', createPayment);
router.get('/status/:id', getPaymentStatus);
router.post('/verify', verifyPayment);

// Protected routes (require authentication)
// Note: This route is mounted at /api/payment, so full path is /api/payment/export
// But frontend expects /api/payments/export, so we'll handle it in app.ts
router.get('/export', authenticate, exportPayments);

export default router;


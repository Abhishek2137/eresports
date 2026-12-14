import { Router } from 'express';
import {
  getAllRegistrations,
  getRegistrationById,
  createRegistration,
  updateRegistration,
  deleteRegistration,
} from '../controllers/registration.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/', createRegistration);

// Protected routes (require authentication)
router.get('/', authenticate, getAllRegistrations);
router.get('/:id', authenticate, getRegistrationById);
router.put('/:id', authenticate, updateRegistration);
router.delete('/:id', authenticate, deleteRegistration);

export default router;


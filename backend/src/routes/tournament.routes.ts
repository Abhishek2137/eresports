import { Router } from 'express';
import {
  getAllTournaments,
  getTournamentById,
  createTournament,
  updateTournament,
  deleteTournament,
} from '../controllers/tournament.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/', getAllTournaments);
router.get('/:id', getTournamentById);

// Protected routes (require authentication)
router.post('/', authenticate, createTournament);
router.put('/:id', authenticate, updateTournament);
router.delete('/:id', authenticate, deleteTournament);

export default router;


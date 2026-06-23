import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/leaderboard', userController.getLeaderboard);
router.get('/:id', userController.getUserById);
router.put('/profile', requireAuth, userController.updateProfile);

export default router;

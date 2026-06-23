import { Router } from 'express';
import * as userController from '../controllers/userController.js';

const router = Router();

router.get('/', userController.getLeaderboard);
router.get('/rank/:userId', userController.getUserRank);

export default router;

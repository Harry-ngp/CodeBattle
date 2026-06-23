import { Router } from 'express';
import * as matchController from '../controllers/matchController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

import * as submissionController from '../controllers/submissionController.js';

const router = Router();

router.use(requireAuth);

router.post('/', matchController.createMatch);
router.post('/create', matchController.createMatch);
router.post('/join/code', matchController.joinMatchByCode);
router.post('/:matchId/join', matchController.joinMatch);
router.get('/history', matchController.getMatchHistory);
router.get('/user/history', matchController.getMatchHistory);
router.get('/:matchId', matchController.getMatchDetails);
router.post('/:matchId/submit', submissionController.submitCode);
router.get('/:matchId/analytics', matchController.getMatchAnalytics);

export default router;


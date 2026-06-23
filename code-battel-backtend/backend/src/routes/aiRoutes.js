import { Router } from 'express';
import * as aiController from '../controllers/aiController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.post('/feedback', aiController.getCodeFeedback);
router.post('/hint', aiController.getHint);

export default router;

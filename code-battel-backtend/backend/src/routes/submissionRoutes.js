import { Router } from 'express';
import * as submissionController from '../controllers/submissionController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', submissionController.submitCode);
router.get('/:submissionId', submissionController.getSubmissionDetails);
router.get('/match/:matchId', submissionController.getSubmissionsForMatch);

export default router;

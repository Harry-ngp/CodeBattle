import { Router } from 'express';
import * as questionController from '../controllers/questionController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', questionController.getAllQuestions);
router.get('/:id', questionController.getQuestionById);
router.post('/', requireAuth, questionController.createQuestion);

export default router;

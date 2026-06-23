import { Router } from 'express';
import * as chatController from '../controllers/chatController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/:roomId/messages', chatController.getRoomMessages);
router.post('/:roomId/messages', chatController.sendMessageToRoom);

export default router;

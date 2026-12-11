import { Router } from 'express';
import { messageController } from '../controllers/message.controller';
import { authenticateJWT } from '../middleware/auth.middleware';

const router = Router();

// All protected
router.use(authenticateJWT);

router.get('/conversations', messageController.getConversations);
router.get('/:userId', messageController.getMessageHistory);
router.post('/:userId', messageController.sendMessage);
router.put('/:userId/read', messageController.markMessagesAsRead);

export default router;

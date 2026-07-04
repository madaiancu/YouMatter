import { Router } from 'express';
import {
  createConversation,
  getConversations,
  getConversation,
  sendMessage,
  analyzeMessage,
} from '../controllers/conversationController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', createConversation);
router.get('/', getConversations);
router.get('/:id', getConversation);
router.post('/message', sendMessage);
router.post('/analyze', analyzeMessage);

export default router;

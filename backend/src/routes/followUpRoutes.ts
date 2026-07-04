import { Router, RequestHandler } from 'express';
import {
  getPendingFollowUps,
  respondToFollowUp,
  getFollowUpStatistics,
  getCounselorFollowUps,
} from '../controllers/followUpController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/pending', authenticateToken as RequestHandler, getPendingFollowUps as RequestHandler);
router.get('/statistics', authenticateToken as RequestHandler, getFollowUpStatistics as RequestHandler);
router.get('/counselor-cases', authenticateToken as RequestHandler, getCounselorFollowUps as RequestHandler);
router.patch('/:id/respond', authenticateToken as RequestHandler, respondToFollowUp as RequestHandler);

export default router;

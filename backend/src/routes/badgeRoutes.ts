import { Router, RequestHandler } from 'express';
import {
  getMyBadges,
  getAllBadges,
  awardBadge,
  getBadgeStatistics
} from '../controllers/badgeController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken as RequestHandler, getMyBadges as RequestHandler);
router.get('/all', authenticateToken as RequestHandler, getAllBadges as RequestHandler);
router.get('/statistics', authenticateToken as RequestHandler, getBadgeStatistics as RequestHandler);
router.post('/award', authenticateToken as RequestHandler, awardBadge as RequestHandler);

export default router;

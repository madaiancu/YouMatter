import { Router, RequestHandler } from 'express';
import {
  saveMoodEntry,
  getMyMoodHistory,
  getTodayMood,
  getMoodStatistics
} from '../controllers/moodController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken as RequestHandler, saveMoodEntry as RequestHandler);
router.get('/', authenticateToken as RequestHandler, getMyMoodHistory as RequestHandler);
router.get('/today', authenticateToken as RequestHandler, getTodayMood as RequestHandler);
router.get('/statistics', authenticateToken as RequestHandler, getMoodStatistics as RequestHandler);

export default router;

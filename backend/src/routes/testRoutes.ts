import { Router, RequestHandler } from 'express';
import {
  saveTestResult,
  getMyTestResults,
  getLatestTestResult,
  getTestStatistics
} from '../controllers/testController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken as RequestHandler, saveTestResult as RequestHandler);
router.get('/', authenticateToken as RequestHandler, getMyTestResults as RequestHandler);
router.get('/statistics', authenticateToken as RequestHandler, getTestStatistics as RequestHandler);
router.get('/latest/:testType', authenticateToken as RequestHandler, getLatestTestResult as RequestHandler);

export default router;

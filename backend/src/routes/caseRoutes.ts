import { Router } from 'express';
import {
  getConversationsMetadata,
  getClassStatistics,
  createCase,
  getCases,
  getCase,
  updateCase,
} from '../controllers/caseController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);
router.use(requireRole('CONSILIER', 'ADMIN'));

router.get('/statistics', getConversationsMetadata);
router.get('/by-class', getClassStatistics);

router.post('/', createCase);
router.get('/', getCases);
router.get('/:id', getCase);
router.patch('/:id', updateCase);

export default router;

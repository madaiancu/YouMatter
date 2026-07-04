import { Router, RequestHandler } from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import {
  getInterventions,
  createIntervention,
  updateIntervention,
  deleteIntervention,
} from '../controllers/interventionController';

const router = Router();

router.use(authenticateToken as RequestHandler);
router.use(requireRole('CONSILIER', 'ADMIN') as RequestHandler);

router.get('/', getInterventions as RequestHandler);
router.post('/', createIntervention as RequestHandler);
router.patch('/:id', updateIntervention as RequestHandler);
router.delete('/:id', deleteIntervention as RequestHandler);

export default router;

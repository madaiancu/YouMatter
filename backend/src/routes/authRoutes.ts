import { Router, RequestHandler } from 'express';
import {
  register,
  login,
  getMe,
  changePassword,
  updateProfile,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticateToken as RequestHandler, getMe as RequestHandler);
router.post('/change-password', authenticateToken as RequestHandler, changePassword as RequestHandler);
router.patch('/profile', authenticateToken as RequestHandler, updateProfile as RequestHandler);

export default router;

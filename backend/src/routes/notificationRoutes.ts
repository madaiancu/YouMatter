import { Router, RequestHandler } from 'express';
import {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  createNotification,
  deleteNotification
} from '../controllers/notificationController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken as RequestHandler, getMyNotifications as RequestHandler);
router.get('/unread-count', authenticateToken as RequestHandler, getUnreadCount as RequestHandler);
router.post('/', authenticateToken as RequestHandler, createNotification as RequestHandler);
router.patch('/read-all', authenticateToken as RequestHandler, markAllAsRead as RequestHandler);
router.patch('/:id/read', authenticateToken as RequestHandler, markAsRead as RequestHandler);
router.delete('/:id', authenticateToken as RequestHandler, deleteNotification as RequestHandler);

export default router;

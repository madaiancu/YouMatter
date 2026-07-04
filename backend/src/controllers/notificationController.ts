import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, CreateNotificationDto } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ValidationError, UnauthorizedError, NotFoundError } from '../utils/errors';

export async function getMyNotifications(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { unreadOnly } = req.query;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    let queryText = `
      SELECT
        id, type, title, message, link,
        is_read as "isRead", read_at as "readAt",
        created_at as "createdAt"
      FROM notifications
      WHERE user_id = $1
    `;
    const params: any[] = [userId];

    if (unreadOnly === 'true') {
      queryText += ` AND is_read = false`;
    }

    queryText += ` ORDER BY created_at DESC LIMIT 50`;

    const results = await query(queryText, params);

    sendSuccess(res, results.rows);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get notifications error:', error);
    sendError(res, 'Failed to get notifications', 500);
  }
}

export async function getUnreadCount(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const result = await query(
      `SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false`,
      [userId]
    );

    sendSuccess(res, { unreadCount: parseInt(result.rows[0].count) });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get unread count error:', error);
    sendError(res, 'Failed to get unread count', 500);
  }
}

export async function markAsRead(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const updateResult = await query(
      `UPDATE notifications
       SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND user_id = $2
       RETURNING id, is_read as "isRead", read_at as "readAt"`,
      [id, userId]
    );

    if (updateResult.rows.length === 0) {
      throw new NotFoundError('Notification not found');
    }

    sendSuccess(res, updateResult.rows[0], 'Notification marked as read');
  } catch (error: any) {
    if (error instanceof NotFoundError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Mark as read error:', error);
    sendError(res, 'Failed to mark as read', 500);
  }
}

export async function markAllAsRead(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const updateResult = await query(
      `UPDATE notifications
       SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND is_read = false
       RETURNING id`,
      [userId]
    );

    sendSuccess(res, {
      markedCount: updateResult.rowCount
    }, 'All notifications marked as read');
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Mark all as read error:', error);
    sendError(res, 'Failed to mark all as read', 500);
  }
}

export async function createNotification(req: AuthRequest, res: Response) {
  try {
    const data = (req as any).body;

    if (!data.userId || !data.type || !data.title || !data.message) {
      throw new ValidationError('userId, type, title, and message are required');
    }

    const validTypes = ['FOLLOW_UP', 'CASE_ALERT', 'CASE_UPDATE', 'TEST_REMINDER', 'MOOD_REMINDER', 'SYSTEM'];
    if (!validTypes.includes(data.type)) {
      throw new ValidationError('Invalid notification type');
    }

    const result = await query(
      `INSERT INTO notifications (user_id, type, title, message, link)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
         id, type, title, message, link,
         is_read as "isRead", created_at as "createdAt"`,
      [data.userId, data.type, data.title, data.message, data.link || null]
    );

    sendSuccess(res, result.rows[0], 'Notification created', 201);
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return sendError(res, error.message, 400);
    }
    console.error('Create notification error:', error);
    sendError(res, 'Failed to create notification', 500);
  }
}

export async function deleteNotification(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { id } = req.params;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const deleteResult = await query(
      `DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, userId]
    );

    if (deleteResult.rows.length === 0) {
      throw new NotFoundError('Notification not found');
    }

    sendSuccess(res, null, 'Notification deleted');
  } catch (error: any) {
    if (error instanceof NotFoundError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Delete notification error:', error);
    sendError(res, 'Failed to delete notification', 500);
  }
}

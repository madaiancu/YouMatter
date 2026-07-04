import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, UpdateFollowUpDto, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { UnauthorizedError, NotFoundError, ForbiddenError } from '../utils/errors';
import {
  createReminderFollowUp,
  getHighestSeverityConversationId,
  getReminderIntervalDays,
  hasAnyPendingFollowUp,
} from '../services/followUpSchedulingService';

async function markFollowUpResponded(
  id: string,
  userId: string,
  data: UpdateFollowUpDto
) {
  const updates: string[] = [];
  const params: any[] = [];
  let paramIndex = 1;

  if (data.response !== undefined) {
    updates.push(`response = $${paramIndex++}`);
    params.push(data.response);
  }
  if (data.talkedToAdult !== undefined) {
    updates.push(`talked_to_adult = $${paramIndex++}`);
    params.push(data.talkedToAdult);
  }
  if (data.adultType !== undefined) {
    updates.push(`adult_type = $${paramIndex++}`);
    params.push(data.adultType);
  }

  updates.push(`status = 'RESPONDED'`);
  updates.push(`responded_at = CURRENT_TIMESTAMP`);
  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  params.push(id, userId);

  return query(
    `UPDATE follow_ups
     SET ${updates.join(', ')}
     WHERE id = $${paramIndex++} AND user_id = $${paramIndex}
     RETURNING id, conversation_id as "conversationId"`,
    params
  );
}

async function scheduleReminderIfNeeded(
  userId: string,
  responseType: string | undefined,
  talkedToAdult: boolean,
  conversationIds: (string | null)[]
) {
  if ((responseType !== 'not_yet' && responseType !== 'dont_want') || talkedToAdult) {
    return;
  }

  if (await hasAnyPendingFollowUp(userId)) {
    return;
  }

  const conversationId = await getHighestSeverityConversationId(userId, conversationIds);
  const intervalDays = await getReminderIntervalDays(conversationId);
  await createReminderFollowUp(userId, conversationId, intervalDays);
}

export async function getPendingFollowUps(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const results = await query(
      `SELECT
        id, message, status,
        scheduled_for as "scheduledFor",
        created_at as "createdAt"
      FROM follow_ups
      WHERE user_id = $1
        AND status = 'PENDING'
        AND scheduled_for <= CURRENT_TIMESTAMP
      ORDER BY scheduled_for ASC
      LIMIT 1`,
      [userId]
    );

    sendSuccess(res, results.rows);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get pending follow-ups error:', error);
    sendError(res, 'Failed to get pending follow-ups', 500);
  }
}

export async function respondToFollowUp(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const data: UpdateFollowUpDto = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const followUpResult = await query(
      'SELECT id, status, conversation_id as "conversationId" FROM follow_ups WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (followUpResult.rows.length === 0) {
      throw new NotFoundError('Follow-up not found');
    }

    const conversationId = followUpResult.rows[0].conversationId as string | null;
    const updateResult = await markFollowUpResponded(id, userId, data);

    await scheduleReminderIfNeeded(
      userId,
      data.responseType,
      Boolean(data.talkedToAdult),
      [conversationId]
    );

    sendSuccess(res, updateResult.rows[0], 'Follow-up response saved');
  } catch (error: any) {
    if (error instanceof NotFoundError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Respond to follow-up error:', error);
    sendError(res, 'Failed to respond to follow-up', 500);
  }
}

export async function getFollowUpStatistics(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    const user = userResult.rows[0];

    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access statistics');
    }

    const statsResult = await query(
      `SELECT
        f.status,
        COUNT(*) as count
      FROM follow_ups f
      INNER JOIN users u ON f.user_id = u.id
      WHERE u.school_id = $1 AND u.role = $2
      GROUP BY f.status`,
      [user.school_id, UserRole.ELEV]
    );

    const talkedResult = await query(
      `SELECT
        COUNT(*) as "totalResponded",
        SUM(CASE WHEN f.talked_to_adult = true THEN 1 ELSE 0 END) as "talkedToAdult"
      FROM follow_ups f
      INNER JOIN users u ON f.user_id = u.id
      WHERE u.school_id = $1
        AND u.role = $2
        AND f.status = 'RESPONDED'`,
      [user.school_id, UserRole.ELEV]
    );

    sendSuccess(res, {
      byStatus: statsResult.rows.reduce((acc: any, row: any) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, {}),
      responseStats: {
        totalResponded: parseInt(talkedResult.rows[0].totalResponded) || 0,
        talkedToAdult: parseInt(talkedResult.rows[0].talkedToAdult) || 0,
      },
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get follow-up statistics error:', error);
    sendError(res, 'Failed to get statistics', 500);
  }
}

export async function getCounselorFollowUps(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    const user = userResult.rows[0];
    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access follow-up cases');
    }

    const result = await query(
      `SELECT
         f.id,
         f.status,
         f.response,
         f.talked_to_adult as "talkedToAdult",
         f.scheduled_for as "scheduledFor",
         f.created_at as "createdAt",
         CASE
           WHEN f.status = 'PENDING' AND f.scheduled_for < CURRENT_TIMESTAMP THEN 'OVERDUE'
           WHEN f.status = 'PENDING' AND f.scheduled_for::date = CURRENT_DATE THEN 'DUE_TODAY'
           ELSE 'NORMAL'
         END as urgency,
         CASE
           WHEN u.class IS NULL OR TRIM(u.class) = '' THEN 'Necunoscut'
           WHEN LOWER(u.class) LIKE '%gimnaz%' THEN 'Gimnaziu'
           WHEN LOWER(u.class) LIKE '%lice%' THEN 'Liceu'
           WHEN u.class ~ '^[5-8]' THEN 'Gimnaziu'
           WHEN u.class ~ '^(9|10|11|12)' THEN 'Liceu'
           ELSE INITCAP(u.class)
         END as "educationLevel",
         COALESCE(
           ma_latest.bullying_type,
           NULLIF(c.bullying_type, 'NONE'::bullying_type)
         ) as "bullyingType",
         COALESCE(ma_latest.severity, c.severity) as severity
       FROM follow_ups f
       INNER JOIN users u ON f.user_id = u.id
       LEFT JOIN conversations c ON c.id = f.conversation_id
       LEFT JOIN LATERAL (
         SELECT
           ma.bullying_type,
           ma.severity,
           ma.created_at
         FROM message_analysis ma
         WHERE ma.conversation_id = c.id
           AND ma.bullying_type <> 'NONE'::bullying_type
         ORDER BY ma.created_at DESC
         LIMIT 1
       ) ma_latest ON true
       WHERE u.school_id = $1
         AND u.role = $2
       ORDER BY
         CASE
           WHEN f.status = 'PENDING' AND f.scheduled_for < CURRENT_TIMESTAMP THEN 0
           WHEN f.status = 'PENDING' AND f.scheduled_for::date = CURRENT_DATE THEN 1
           ELSE 2
         END,
         f.scheduled_for ASC`,
      [user.school_id, UserRole.ELEV]
    );

    sendSuccess(res, result.rows);
  } catch (error: any) {
    if (
      error instanceof UnauthorizedError ||
      error instanceof ForbiddenError ||
      error instanceof NotFoundError
    ) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get counselor follow-ups error:', error);
    sendError(res, 'Failed to get counselor follow-ups', 500);
  }
}

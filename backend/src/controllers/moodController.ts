import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, CreateMoodEntryDto, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ValidationError, UnauthorizedError, ForbiddenError } from '../utils/errors';

export async function saveMoodEntry(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const data: CreateMoodEntryDto = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    if (!data.mood || data.score === undefined) {
      throw new ValidationError('Mood and score are required');
    }

    const validMoods = ['FOARTE_RAU', 'RAU', 'NEUTRU', 'BINE', 'FOARTE_BINE'];
    if (!validMoods.includes(data.mood)) {
      throw new ValidationError('Invalid mood value');
    }

    if (data.score < 1 || data.score > 10) {
      throw new ValidationError('Score must be between 1 and 10');
    }

    const today = new Date().toISOString().split('T')[0];
    const existingResult = await query(
      `SELECT id FROM mood_entries
       WHERE user_id = $1 AND DATE(created_at) = $2`,
      [userId, today]
    );

    let result;

    if (existingResult.rows.length > 0) {

      result = await query(
        `UPDATE mood_entries
         SET mood = $1, score = $2, notes = $3, emotions = $4
         WHERE id = $5
         RETURNING
           id, mood, score, notes, emotions,
           created_at as "createdAt"`,
        [
          data.mood,
          data.score,
          data.notes || null,
          data.emotions || null,
          existingResult.rows[0].id,
        ]
      );
    } else {

      result = await query(
        `INSERT INTO mood_entries (user_id, mood, score, notes, emotions)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING
           id, mood, score, notes, emotions,
           created_at as "createdAt"`,
        [
          userId,
          data.mood,
          data.score,
          data.notes || null,
          data.emotions || null,
        ]
      );
    }

    sendSuccess(res, result.rows[0], 'Mood entry saved', 201);
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Save mood entry error:', error);
    sendError(res, 'Failed to save mood entry', 500);
  }
}

export async function getMyMoodHistory(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { days } = req.query;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const daysLimit = parseInt(days as string) || 30;

    const results = await query(
      `SELECT
        id, mood, score, notes, emotions,
        created_at as "createdAt"
      FROM mood_entries
      WHERE user_id = $1 AND created_at >= CURRENT_DATE - INTERVAL '${daysLimit} days'
      ORDER BY created_at DESC`,
      [userId]
    );

    sendSuccess(res, results.rows);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get mood history error:', error);
    sendError(res, 'Failed to get mood history', 500);
  }
}

export async function getTodayMood(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const today = new Date().toISOString().split('T')[0];

    const result = await query(
      `SELECT
        id, mood, score, notes, emotions,
        created_at as "createdAt"
      FROM mood_entries
      WHERE user_id = $1 AND DATE(created_at) = $2`,
      [userId, today]
    );

    if (result.rows.length === 0) {
      return sendSuccess(res, null, 'No mood entry for today');
    }

    sendSuccess(res, result.rows[0]);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get today mood error:', error);
    sendError(res, 'Failed to get today mood', 500);
  }
}

export async function getMoodStatistics(req: AuthRequest, res: Response) {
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
      throw new UnauthorizedError('User not found');
    }

    const user = userResult.rows[0];

    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access statistics');
    }

    const statsResult = await query(
      `SELECT
        mood,
        COUNT(*) as count,
        AVG(score) as "avgScore"
      FROM mood_entries me
      INNER JOIN users u ON me.user_id = u.id
      WHERE u.school_id = $1
        AND u.role = $2
        AND me.created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY mood
      ORDER BY mood`,
      [user.school_id, UserRole.ELEV]
    );

    const trendResult = await query(
      `SELECT
        DATE(me.created_at) as date,
        AVG(me.score) as "avgScore",
        COUNT(DISTINCT me.user_id) as "uniqueStudents"
      FROM mood_entries me
      INNER JOIN users u ON me.user_id = u.id
      WHERE u.school_id = $1
        AND u.role = $2
        AND me.created_at >= CURRENT_DATE - INTERVAL '14 days'
      GROUP BY DATE(me.created_at)
      ORDER BY date DESC`,
      [user.school_id, UserRole.ELEV]
    );

    const lowMoodResult = await query(
      `SELECT COUNT(DISTINCT me.user_id) as count
       FROM mood_entries me
       INNER JOIN users u ON me.user_id = u.id
       WHERE u.school_id = $1
         AND u.role = $2
         AND me.score <= 3
         AND me.created_at >= CURRENT_DATE - INTERVAL '7 days'`,
      [user.school_id, UserRole.ELEV]
    );

    sendSuccess(res, {
      byMood: statsResult.rows.map(row => ({
        mood: row.mood,
        count: parseInt(row.count),
        avgScore: parseFloat(row.avgScore).toFixed(2),
      })),
      dailyTrend: trendResult.rows.map(row => ({
        date: row.date,
        avgScore: parseFloat(row.avgScore).toFixed(2),
        uniqueStudents: parseInt(row.uniqueStudents),
      })),
      studentsWithLowMood: parseInt(lowMoodResult.rows[0].count),
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get mood statistics error:', error);
    sendError(res, 'Failed to get statistics', 500);
  }
}

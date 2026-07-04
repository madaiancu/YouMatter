import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ValidationError, UnauthorizedError, ForbiddenError } from '../utils/errors';

const BADGE_DEFINITIONS = {
  PRIMA_CONVERSATIE: {
    name: 'Prima Conversație',
    description: 'Ai început prima ta conversație cu YouMatter',
    icon: '💬',
  },
  PRIMUL_PAS: {
    name: 'Primul Pas',
    description: 'Ai făcut primul pas pentru a cere ajutor',
    icon: '👣',
  },
  CURAJOS: {
    name: 'Curajos',
    description: 'Ai vorbit despre o situație dificilă',
    icon: '🦁',
  },
  REZILIENT: {
    name: 'Rezilient',
    description: 'Ai completat testul de reziliență',
    icon: '💪',
  },
  EMPATIC: {
    name: 'Empatic',
    description: 'Ai completat testul de empatie',
    icon: '❤️',
  },
  INVATA_MULT: {
    name: 'Învață Mult',
    description: 'Ai completat quiz-ul educațional',
    icon: '📚',
  },
  AJUTOR_CAUTAT: {
    name: 'Ajutor Căutat',
    description: 'Ai vorbit cu un adult despre situația ta',
    icon: '🤝',
  },
  STREAK_7: {
    name: 'Streak 7 Zile',
    description: 'Ai folosit aplicația 7 zile la rând',
    icon: '🔥',
  },
  STREAK_30: {
    name: 'Streak 30 Zile',
    description: 'Ai folosit aplicația 30 de zile la rând',
    icon: '⭐',
  },
};

export async function getMyBadges(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const results = await query(
      `SELECT
        badge_type as "badgeType",
        earned_at as "earnedAt"
      FROM user_badges
      WHERE user_id = $1
      ORDER BY earned_at DESC`,
      [userId]
    );

    const badges = results.rows.map(row => ({
      ...row,
      ...BADGE_DEFINITIONS[row.badgeType as keyof typeof BADGE_DEFINITIONS],
    }));

    sendSuccess(res, badges);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get badges error:', error);
    sendError(res, 'Failed to get badges', 500);
  }
}

export async function getAllBadges(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const earnedResult = await query(
      `SELECT badge_type, earned_at FROM user_badges WHERE user_id = $1`,
      [userId]
    );

    const earnedMap = earnedResult.rows.reduce((acc: any, row: any) => {
      acc[row.badge_type] = row.earned_at;
      return acc;
    }, {});

    const allBadges = Object.entries(BADGE_DEFINITIONS).map(([type, details]) => ({
      badgeType: type,
      ...details,
      earned: !!earnedMap[type],
      earnedAt: earnedMap[type] || null,
    }));

    sendSuccess(res, allBadges);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get all badges error:', error);
    sendError(res, 'Failed to get badges', 500);
  }
}

export async function awardBadge(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { badgeType } = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    if (!badgeType) {
      throw new ValidationError('Badge type is required');
    }

    const validBadgeTypes = Object.keys(BADGE_DEFINITIONS);
    if (!validBadgeTypes.includes(badgeType)) {
      throw new ValidationError('Invalid badge type');
    }

    const existingResult = await query(
      `SELECT id FROM user_badges WHERE user_id = $1 AND badge_type = $2`,
      [userId, badgeType]
    );

    if (existingResult.rows.length > 0) {
      return sendSuccess(res, {
        alreadyEarned: true,
        ...BADGE_DEFINITIONS[badgeType as keyof typeof BADGE_DEFINITIONS],
      }, 'Badge already earned');
    }

    const result = await query(
      `INSERT INTO user_badges (user_id, badge_type)
       VALUES ($1, $2)
       RETURNING badge_type as "badgeType", earned_at as "earnedAt"`,
      [userId, badgeType]
    );

    const badge = {
      ...result.rows[0],
      ...BADGE_DEFINITIONS[badgeType as keyof typeof BADGE_DEFINITIONS],
      newBadge: true,
    };

    sendSuccess(res, badge, 'Badge earned!', 201);
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Award badge error:', error);
    sendError(res, 'Failed to award badge', 500);
  }
}

export async function checkAndAwardBadges(userId: string): Promise<string[]> {
  const awardedBadges: string[] = [];

  try {

    const convResult = await query(
      `SELECT id FROM conversations WHERE user_id = $1 LIMIT 1`,
      [userId]
    );
    if (convResult.rows.length > 0) {
      const awarded = await tryAwardBadge(userId, 'PRIMA_CONVERSATIE');
      if (awarded) awardedBadges.push('PRIMA_CONVERSATIE');
    }

    const testTypes = [
      { type: 'REZILIENTA', badge: 'REZILIENT' },
      { type: 'EMPATIE', badge: 'EMPATIC' },
      { type: 'QUIZ_EDUCATIONAL', badge: 'INVATA_MULT' },
    ];

    for (const { type, badge } of testTypes) {
      const testResult = await query(
        `SELECT id FROM test_results WHERE user_id = $1 AND test_type = $2 LIMIT 1`,
        [userId, type]
      );
      if (testResult.rows.length > 0) {
        const awarded = await tryAwardBadge(userId, badge);
        if (awarded) awardedBadges.push(badge);
      }
    }

    const followUpResult = await query(
      `SELECT id FROM follow_ups WHERE user_id = $1 AND talked_to_adult = true LIMIT 1`,
      [userId]
    );
    if (followUpResult.rows.length > 0) {
      const awarded = await tryAwardBadge(userId, 'AJUTOR_CAUTAT');
      if (awarded) awardedBadges.push('AJUTOR_CAUTAT');
    }

  } catch (error) {
    console.error('Check badges error:', error);
  }

  return awardedBadges;
}

async function tryAwardBadge(userId: string, badgeType: string): Promise<boolean> {
  try {
    await query(
      `INSERT INTO user_badges (user_id, badge_type)
       VALUES ($1, $2)
       ON CONFLICT (user_id, badge_type) DO NOTHING`,
      [userId, badgeType]
    );
    return true;
  } catch (error) {
    return false;
  }
}

export async function getBadgeStatistics(req: AuthRequest, res: Response) {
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
        ub.badge_type as "badgeType",
        COUNT(*) as count
      FROM user_badges ub
      INNER JOIN users u ON ub.user_id = u.id
      WHERE u.school_id = $1 AND u.role = $2
      GROUP BY ub.badge_type
      ORDER BY count DESC`,
      [user.school_id, UserRole.ELEV]
    );

    const topStudentsResult = await query(
      `SELECT
        COUNT(*) as "badgeCount"
      FROM user_badges ub
      INNER JOIN users u ON ub.user_id = u.id
      WHERE u.school_id = $1 AND u.role = $2
      GROUP BY ub.user_id
      ORDER BY "badgeCount" DESC
      LIMIT 1`,
      [user.school_id, UserRole.ELEV]
    );

    sendSuccess(res, {
      byBadgeType: statsResult.rows.map(row => ({
        badgeType: row.badgeType,
        count: parseInt(row.count),
        ...BADGE_DEFINITIONS[row.badgeType as keyof typeof BADGE_DEFINITIONS],
      })),
      maxBadgesPerStudent: topStudentsResult.rows[0]?.badgeCount || 0,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get badge statistics error:', error);
    sendError(res, 'Failed to get statistics', 500);
  }
}

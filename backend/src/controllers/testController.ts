import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, CreateTestResultDto, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ValidationError, UnauthorizedError, NotFoundError, ForbiddenError } from '../utils/errors';

export async function saveTestResult(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const data: CreateTestResultDto = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    if (!data.testType) {
      throw new ValidationError('Test type is required');
    }

    const validTestTypes = ['AUTO_EVALUARE', 'EMPATIE', 'QUIZ_EDUCATIONAL', 'PERSONALITATE', 'REZILIENTA'];
    if (!validTestTypes.includes(data.testType)) {
      throw new ValidationError('Invalid test type');
    }

    const result = await query(
      `INSERT INTO test_results (user_id, test_type, score, result, answers)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
         id, test_type as "testType", score, result, answers,
         created_at as "createdAt"`,
      [
        userId,
        data.testType,
        data.score || null,
        data.result ? JSON.stringify(data.result) : null,
        data.answers ? JSON.stringify(data.answers) : null,
      ]
    );

    sendSuccess(res, result.rows[0], 'Test result saved', 201);
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof UnauthorizedError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Save test result error:', error);
    sendError(res, 'Failed to save test result', 500);
  }
}

export async function getMyTestResults(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { testType } = req.query;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    let queryText = `
      SELECT
        id, test_type as "testType", score, result, answers,
        created_at as "createdAt"
      FROM test_results
      WHERE user_id = $1
    `;
    const params: any[] = [userId];

    if (testType) {
      queryText += ` AND test_type = $2`;
      params.push(testType);
    }

    queryText += ` ORDER BY created_at DESC`;

    const results = await query(queryText, params);

    sendSuccess(res, results.rows);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get test results error:', error);
    sendError(res, 'Failed to get test results', 500);
  }
}

export async function getLatestTestResult(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { testType } = req.params;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const result = await query(
      `SELECT
        id, test_type as "testType", score, result, answers,
        created_at as "createdAt"
      FROM test_results
      WHERE user_id = $1 AND test_type = $2
      ORDER BY created_at DESC
      LIMIT 1`,
      [userId, testType]
    );

    if (result.rows.length === 0) {
      return sendSuccess(res, null, 'No test results found');
    }

    sendSuccess(res, result.rows[0]);
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Get latest test result error:', error);
    sendError(res, 'Failed to get test result', 500);
  }
}

export async function getTestStatistics(req: AuthRequest, res: Response) {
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
        tr.test_type as "testType",
        COUNT(*) as "totalTests",
        AVG(tr.score) as "averageScore",
        MIN(tr.score) as "minScore",
        MAX(tr.score) as "maxScore"
      FROM test_results tr
      INNER JOIN users u ON tr.user_id = u.id
      WHERE u.school_id = $1 AND u.role = $2
      GROUP BY tr.test_type
      ORDER BY tr.test_type`,
      [user.school_id, UserRole.ELEV]
    );

    const studentsResult = await query(
      `SELECT COUNT(DISTINCT tr.user_id) as "totalStudents"
       FROM test_results tr
       INNER JOIN users u ON tr.user_id = u.id
       WHERE u.school_id = $1 AND u.role = $2`,
      [user.school_id, UserRole.ELEV]
    );

    sendSuccess(res, {
      byTestType: statsResult.rows.map(row => ({
        ...row,
        totalTests: parseInt(row.totalTests),
        averageScore: row.averageScore ? parseFloat(row.averageScore).toFixed(2) : null,
        minScore: row.minScore ? parseFloat(row.minScore) : null,
        maxScore: row.maxScore ? parseFloat(row.maxScore) : null,
      })),
      totalStudentsWithTests: parseInt(studentsResult.rows[0].totalStudents),
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get test statistics error:', error);
    sendError(res, 'Failed to get statistics', 500);
  }
}

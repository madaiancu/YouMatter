import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, CreateCaseDto, UpdateCaseDto, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { NotFoundError, ValidationError, ForbiddenError } from '../utils/errors';

export async function getConversationsMetadata(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { schoolId } = req.query;

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];

    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access this');
    }

    const targetSchoolId = (schoolId as string) || counselor.school_id;
    if (!targetSchoolId) {
      return sendSuccess(res, {
        statistics: {
          total: 0,
          byType: {},
          bySeverity: {},
        },
        recentCases: [],
      });
    }

    const effectiveCasesCte = `
      WITH effective_cases AS (
        SELECT
          c.id,
          c.created_at,
          CASE
            WHEN u.class IS NULL OR TRIM(u.class) = '' THEN 'Necunoscut'
            WHEN LOWER(u.class) LIKE '%gimnaz%' THEN 'Gimnaziu'
            WHEN LOWER(u.class) LIKE '%lice%' THEN 'Liceu'
            WHEN u.class ~ '^[5-8]' THEN 'Gimnaziu'
            WHEN u.class ~ '^(9|10|11|12)' THEN 'Liceu'
            ELSE INITCAP(u.class)
          END AS education_level,
          COALESCE(
            ma_latest.bullying_type,
            NULLIF(c.bullying_type, 'NONE'::bullying_type)
          ) AS effective_bullying_type,
          COALESCE(ma_latest.severity, c.severity) AS effective_severity,
          COALESCE(ma_latest.confidence_score, c.confidence_score) AS effective_confidence_score,
          COALESCE(ma_latest.created_at, c.updated_at, c.created_at) AS effective_detected_at
        FROM conversations c
        INNER JOIN users u ON c.user_id = u.id
        LEFT JOIN LATERAL (
          SELECT
            ma.bullying_type,
            ma.severity,
            ma.confidence_score,
            ma.created_at
          FROM message_analysis ma
          WHERE ma.conversation_id = c.id
            AND ma.bullying_type <> 'NONE'::bullying_type
          ORDER BY ma.created_at DESC
          LIMIT 1
        ) ma_latest ON true
        WHERE u.school_id = $1
          AND u.role = $2
      )
    `;

    const totalResult = await query(
      `${effectiveCasesCte}
       SELECT COUNT(*) as total
       FROM effective_cases
       WHERE effective_bullying_type IS NOT NULL`,
      [targetSchoolId, UserRole.ELEV]
    );
    const total = parseInt(totalResult.rows[0].total);

    const byTypeResult = await query(
      `${effectiveCasesCte}
       SELECT effective_bullying_type as bullying_type, COUNT(*) as count
       FROM effective_cases
       WHERE effective_bullying_type IS NOT NULL
       GROUP BY effective_bullying_type`,
      [targetSchoolId, UserRole.ELEV]
    );

    const byType = byTypeResult.rows.reduce((acc: any, item: any) => {
      acc[item.bullying_type || 'NONE'] = parseInt(item.count);
      return acc;
    }, {} as Record<string, number>);

    const bySeverityResult = await query(
      `${effectiveCasesCte}
       SELECT effective_severity as severity, COUNT(*) as count
       FROM effective_cases
       WHERE effective_bullying_type IS NOT NULL
         AND effective_severity IS NOT NULL
       GROUP BY effective_severity`,
      [targetSchoolId, UserRole.ELEV]
    );

    const bySeverity = bySeverityResult.rows.reduce((acc: any, item: any) => {
      acc[item.severity || 'LOW'] = parseInt(item.count);
      return acc;
    }, {} as Record<string, number>);

    const recentCasesResult = await query(
      `${effectiveCasesCte}
       SELECT
        id,
        education_level as "educationLevel",
        effective_bullying_type as "bullyingType",
        effective_severity as severity,
        effective_confidence_score as "confidenceScore",
        effective_detected_at as "createdAt"
       FROM effective_cases
       WHERE effective_bullying_type IS NOT NULL
       ORDER BY effective_detected_at DESC
       LIMIT 20`,
      [targetSchoolId, UserRole.ELEV]
    );

    sendSuccess(res, {
      statistics: {
        total,
        byType,
        bySeverity,
      },
      recentCases: recentCasesResult.rows,
    });
  } catch (error: any) {
    if (error instanceof ForbiddenError) {
      return sendError(res, error.message, 403);
    }
    console.error('Get conversations metadata error:', error);
    sendError(res, 'Failed to get conversations metadata', 500);
  }
}

export async function getClassStatistics(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];
    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access this');
    }

    if (!counselor.school_id) {
      return sendSuccess(res, []);
    }

    const result = await query(
      `WITH levels AS (
        SELECT unnest(ARRAY['Gimnaziu', 'Liceu']) AS education_level
      ),
      user_levels AS (
        SELECT
          u.id,
          CASE
            WHEN LOWER(u.class) LIKE '%gimnaz%' THEN 'Gimnaziu'
            WHEN LOWER(u.class) LIKE '%lice%' THEN 'Liceu'
            WHEN u.class ~ '^[5-8]' THEN 'Gimnaziu'
            WHEN u.class ~ '^(9|10|11|12)' THEN 'Liceu'
            ELSE NULL
          END AS education_level
        FROM users u
        WHERE u.school_id = $1
          AND u.role = $2
      ),
      effective_cases AS (
        SELECT
          c.id,
          c.user_id,
          COALESCE(
            ma_latest.bullying_type,
            NULLIF(c.bullying_type, 'NONE'::bullying_type)
          ) AS effective_bullying_type,
          COALESCE(ma_latest.severity, c.severity) AS effective_severity
        FROM conversations c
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
        WHERE COALESCE(
          ma_latest.bullying_type,
          NULLIF(c.bullying_type, 'NONE'::bullying_type)
        ) IS NOT NULL
      )
      SELECT
        l.education_level,
        COUNT(DISTINCT ul.id) as total_students,
        COUNT(ec.id) as total_cases,
        COUNT(ec.id) FILTER (WHERE ec.effective_severity IN ('HIGH', 'CRITICAL')) as high_risk,
        COUNT(ec.id) FILTER (WHERE ec.effective_severity = 'MEDIUM') as medium_risk,
        COUNT(ec.id) FILTER (WHERE ec.effective_severity = 'LOW') as low_risk
      FROM levels l
      LEFT JOIN user_levels ul ON ul.education_level = l.education_level
      LEFT JOIN effective_cases ec ON ec.user_id = ul.id
      GROUP BY l.education_level
      HAVING COUNT(ec.id) > 0
      ORDER BY
        CASE l.education_level WHEN 'Gimnaziu' THEN 1 WHEN 'Liceu' THEN 2 ELSE 3 END`,
      [counselor.school_id, UserRole.ELEV]
    );

    const rows = result.rows.map((row: any) => ({
      educationLevel: String(row.education_level || '').toLowerCase(),
      totalStudents: parseInt(row.total_students, 10),
      totalCases: parseInt(row.total_cases, 10),
      highRisk: parseInt(row.high_risk, 10),
      mediumRisk: parseInt(row.medium_risk, 10),
      lowRisk: parseInt(row.low_risk, 10),
    }));

    sendSuccess(res, rows);
  } catch (error: any) {
    if (error instanceof ForbiddenError) {
      return sendError(res, error.message, 403);
    }
    console.error('Get class statistics error:', error);
    sendError(res, 'Failed to get class statistics', 500);
  }
}

export async function createCase(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const data: CreateCaseDto = req.body;

    if (!data.title || !data.description || !data.bullyingType || !data.severity) {
      throw new ValidationError('Missing required fields');
    }

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];

    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can create cases');
    }

    if (!counselor.school_id) {
      throw new ValidationError('Counselor must be assigned to a school');
    }

    const caseCountResult = await query(
      `SELECT COALESCE(MAX(
         (regexp_match(case_number, '^CAZ-(\\d+)$'))[1]::int
       ), 0) AS max_num
       FROM cases`
    );
    const nextCaseNum = parseInt(caseCountResult.rows[0].max_num, 10) + 1;
    const caseNumber = `CAZ-${String(nextCaseNum).padStart(3, '0')}`;

    const newCaseResult = await query(
      `INSERT INTO cases (
        student_id, counselor_id, school_id, conversation_id, case_number,
        title, description, bullying_type, severity, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING
        id, case_number as "caseNumber", title, description,
        bullying_type as "bullyingType", severity, status,
        actions, notes, created_at as "createdAt",
        updated_at as "updatedAt", resolved_at as "resolvedAt"`,
      [
        data.studentId || null,
        counselorId,
        counselor.school_id,
        data.conversationId || null,
        caseNumber,
        data.title,
        data.description,
        data.bullyingType,
        data.severity,
        'NOU',
      ]
    );

    const newCase = newCaseResult.rows[0];

    const schoolResult = await query(
      'SELECT id, name FROM schools WHERE id = $1',
      [counselor.school_id]
    );

    sendSuccess(res, {
      ...newCase,
      school: schoolResult.rows[0] || null,
    }, 'Case created', 201);
  } catch (error: any) {
    if (error instanceof ValidationError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Create case error:', error);
    const detail = error?.message || 'Unknown error';
    sendError(res, `Failed to create case: ${detail}`, 500);
  }
}

export async function getCases(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { status, severity, schoolId } = req.query;

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];

    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access cases');
    }

    let whereClause = '';
    const params: any[] = [];
    let paramIndex = 1;

    if (counselor.role === UserRole.ADMIN && schoolId) {
      whereClause = `WHERE c.school_id = $${paramIndex}`;
      params.push(schoolId);
      paramIndex++;
    } else {
      if (!counselor.school_id) {
        return sendSuccess(res, []);
      }
      whereClause = `WHERE c.school_id = $${paramIndex}`;
      params.push(counselor.school_id);
      paramIndex++;
    }

    if (status) {
      whereClause += ` AND c.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (severity) {
      whereClause += ` AND c.severity = $${paramIndex}`;
      params.push(severity);
      paramIndex++;
    }

    const casesResult = await query(
      `SELECT
        c.id, c.case_number as "caseNumber", c.title, c.description,
        c.bullying_type as "bullyingType", c.severity, c.status,
        c.actions, c.notes, c.created_at as "createdAt",
        c.updated_at as "updatedAt", c.resolved_at as "resolvedAt",
        s.id as "schoolId", s.name as "schoolName",
        conv.id as "conversationId", conv.bullying_type as "conversationBullyingType",
        conv.severity as "conversationSeverity", conv.confidence_score as "conversationConfidenceScore",
        conv.created_at as "conversationCreatedAt"
      FROM cases c
      LEFT JOIN schools s ON c.school_id = s.id
      LEFT JOIN conversations conv ON c.conversation_id = conv.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT 100`,
      params
    );

    const cases = casesResult.rows.map((row: any) => ({
      id: row.id,
      caseNumber: row.caseNumber,
      title: row.title,
      description: row.description,
      bullyingType: row.bullyingType,
      severity: row.severity,
      status: row.status,
      actions: row.actions,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      resolvedAt: row.resolvedAt,
      school: row.schoolId ? {
        id: row.schoolId,
        name: row.schoolName,
      } : null,
      conversation: row.conversationId ? {
        id: row.conversationId,
        bullyingType: row.conversationBullyingType,
        severity: row.conversationSeverity,
        confidenceScore: row.conversationConfidenceScore,
        createdAt: row.conversationCreatedAt,
      } : null,
    }));

    sendSuccess(res, cases);
  } catch (error: any) {
    if (error instanceof ForbiddenError) {
      return sendError(res, error.message, 403);
    }
    console.error('Get cases error:', error);
    sendError(res, 'Failed to get cases', 500);
  }
}

export async function getCase(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { id } = req.params;

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];

    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access cases');
    }

    const caseResult = await query(
      `SELECT
        c.id, c.case_number as "caseNumber", c.title, c.description,
        c.bullying_type as "bullyingType", c.severity, c.status,
        c.actions, c.notes, c.created_at as "createdAt",
        c.updated_at as "updatedAt", c.resolved_at as "resolvedAt",
        s.id as "schoolId", s.name as "schoolName",
        conv.id as "conversationId", conv.bullying_type as "conversationBullyingType",
        conv.severity as "conversationSeverity", conv.confidence_score as "conversationConfidenceScore",
        conv.created_at as "conversationCreatedAt", conv.updated_at as "conversationUpdatedAt"
      FROM cases c
      LEFT JOIN schools s ON c.school_id = s.id
      LEFT JOIN conversations conv ON c.conversation_id = conv.id
      WHERE c.id = $1
        AND ($2 = $3 OR c.school_id = $4)`,
      [id, counselor.role, UserRole.ADMIN, counselor.school_id]
    );

    if (caseResult.rows.length === 0) {
      throw new NotFoundError('Case not found');
    }

    const row = caseResult.rows[0];

    const caseData = {
      id: row.id,
      caseNumber: row.caseNumber,
      title: row.title,
      description: row.description,
      bullyingType: row.bullyingType,
      severity: row.severity,
      status: row.status,
      actions: row.actions,
      notes: row.notes,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      resolvedAt: row.resolvedAt,
      school: row.schoolId ? {
        id: row.schoolId,
        name: row.schoolName,
      } : null,
      conversation: row.conversationId ? {
        id: row.conversationId,
        bullyingType: row.conversationBullyingType,
        severity: row.conversationSeverity,
        confidenceScore: row.conversationConfidenceScore,
        createdAt: row.conversationCreatedAt,
        updatedAt: row.conversationUpdatedAt,
      } : null,
    };

    sendSuccess(res, caseData);
  } catch (error: any) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Get case error:', error);
    sendError(res, 'Failed to get case', 500);
  }
}

export async function updateCase(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { id } = req.params;
    const data: UpdateCaseDto = req.body;

    const counselorResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );

    if (counselorResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }

    const counselor = counselorResult.rows[0];

    if (counselor.role !== UserRole.CONSILIER && counselor.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can update cases');
    }

    const caseCheckResult = await query(
      `SELECT id, resolved_at FROM cases
       WHERE id = $1
         AND ($2 = $3 OR school_id = $4)`,
      [id, counselor.role, UserRole.ADMIN, counselor.school_id]
    );

    if (caseCheckResult.rows.length === 0) {
      throw new NotFoundError('Case not found');
    }

    const caseData = caseCheckResult.rows[0];

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      params.push(data.title);
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      params.push(data.description);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      params.push(data.status);
    }
    if (data.actions !== undefined) {
      updates.push(`actions = $${paramIndex++}`);
      params.push(data.actions);
    }
    if (data.notes !== undefined) {
      updates.push(`notes = $${paramIndex++}`);
      params.push(data.notes);
    }

    if (data.status === 'REZOLVAT' && !caseData.resolved_at) {
      updates.push(`resolved_at = CURRENT_TIMESTAMP`);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(id);

    const updateResult = await query(
      `UPDATE cases
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING
         id, case_number as "caseNumber", title, description,
         bullying_type as "bullyingType", severity, status,
         actions, notes, created_at as "createdAt",
         updated_at as "updatedAt", resolved_at as "resolvedAt"`,
      params
    );

    sendSuccess(res, updateResult.rows[0], 'Case updated');
  } catch (error: any) {
    if (error instanceof NotFoundError || error instanceof ForbiddenError || error instanceof ValidationError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Update case error:', error);
    sendError(res, 'Failed to update case', 500);
  }
}

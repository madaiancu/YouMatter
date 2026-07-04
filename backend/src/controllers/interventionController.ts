import { Response } from 'express';
import { query } from '../database/db';
import { AuthRequest, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ForbiddenError, ValidationError, NotFoundError } from '../utils/errors';

function validateInterventionType(type: string): boolean {
  return ['discutie', 'preventie', 'monitorizare', 'parinti'].includes(type);
}

export async function getInterventions(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { from, to } = req.query as { from?: string; to?: string };

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );
    if (userResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }
    const user = userResult.rows[0];
    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can access interventions');
    }

    let whereClause = 'WHERE school_id = $1';
    const params: any[] = [user.school_id];
    let paramIndex = 2;

    if (from) {
      whereClause += ` AND scheduled_for >= $${paramIndex++}`;
      params.push(from);
    }
    if (to) {
      whereClause += ` AND scheduled_for <= $${paramIndex++}`;
      params.push(to);
    }

    const result = await query(
      `SELECT
        id,
        school_id as "schoolId",
        counselor_id as "counselorId",
        class_name as "className",
        title,
        intervention_type as "interventionType",
        scheduled_for as "scheduledFor",
        duration_minutes as "durationMinutes",
        description,
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM interventions
      ${whereClause}
      ORDER BY scheduled_for ASC`,
      params
    );

    sendSuccess(res, result.rows);
  } catch (error: any) {
    if (error instanceof ForbiddenError) {
      return sendError(res, error.message, 403);
    }
    console.error('Get interventions error:', error);
    sendError(res, 'Failed to get interventions', 500);
  }
}

export async function createIntervention(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const data = (req as any).body as {
      title?: string;
      className?: string;
      interventionType?: string;
      scheduledFor?: string;
      durationMinutes?: number;
      description?: string;
    };

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );
    if (userResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }
    const user = userResult.rows[0];
    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can create interventions');
    }

    if (!data.title || !data.interventionType || !data.scheduledFor) {
      throw new ValidationError('title, interventionType and scheduledFor are required');
    }
    if (!validateInterventionType(data.interventionType)) {
      throw new ValidationError('Invalid interventionType');
    }
    const scheduledDate = new Date(data.scheduledFor);
    if (Number.isNaN(scheduledDate.getTime())) {
      throw new ValidationError('scheduledFor must be a valid date');
    }
    if (scheduledDate.getTime() < Date.now()) {
      throw new ValidationError('Nu poți programa intervenții în trecut');
    }

    const result = await query(
      `INSERT INTO interventions (
        school_id, counselor_id, class_name, title, intervention_type, scheduled_for, duration_minutes, description
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING
        id,
        school_id as "schoolId",
        counselor_id as "counselorId",
        class_name as "className",
        title,
        intervention_type as "interventionType",
        scheduled_for as "scheduledFor",
        duration_minutes as "durationMinutes",
        description,
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"`,
      [
        user.school_id,
        counselorId,
        data.className || null,
        data.title,
        data.interventionType,
        scheduledDate.toISOString(),
        data.durationMinutes || null,
        data.description || null,
      ]
    );

    sendSuccess(res, result.rows[0], 'Intervention created', 201);
  } catch (error: any) {
    if (error instanceof ForbiddenError || error instanceof ValidationError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Create intervention error:', error);
    sendError(res, 'Failed to create intervention', 500);
  }
}

export async function updateIntervention(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { id } = req.params;
    const data = (req as any).body as Record<string, any>;

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );
    if (userResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }
    const user = userResult.rows[0];
    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can update interventions');
    }

    const existingResult = await query(
      'SELECT id FROM interventions WHERE id = $1 AND school_id = $2',
      [id, user.school_id]
    );
    if (existingResult.rows.length === 0) {
      throw new NotFoundError('Intervention not found');
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.title !== undefined) {
      updates.push(`title = $${paramIndex++}`);
      params.push(data.title);
    }
    if (data.className !== undefined) {
      updates.push(`class_name = $${paramIndex++}`);
      params.push(data.className || null);
    }
    if (data.interventionType !== undefined) {
      if (!validateInterventionType(data.interventionType)) {
        throw new ValidationError('Invalid interventionType');
      }
      updates.push(`intervention_type = $${paramIndex++}`);
      params.push(data.interventionType);
    }
    if (data.scheduledFor !== undefined) {
      const scheduledDate = new Date(data.scheduledFor);
      if (Number.isNaN(scheduledDate.getTime())) {
        throw new ValidationError('scheduledFor must be a valid date');
      }
      if (scheduledDate.getTime() < Date.now()) {
        throw new ValidationError('Nu poți programa intervenții în trecut');
      }
      updates.push(`scheduled_for = $${paramIndex++}`);
      params.push(scheduledDate.toISOString());
    }
    if (data.durationMinutes !== undefined) {
      updates.push(`duration_minutes = $${paramIndex++}`);
      params.push(data.durationMinutes || null);
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      params.push(data.description || null);
    }
    if (data.status !== undefined) {
      updates.push(`status = $${paramIndex++}`);
      params.push(data.status);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields provided for update');
    }

    params.push(id);
    const result = await query(
      `UPDATE interventions
       SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
       WHERE id = $${paramIndex}
       RETURNING
        id,
        school_id as "schoolId",
        counselor_id as "counselorId",
        class_name as "className",
        title,
        intervention_type as "interventionType",
        scheduled_for as "scheduledFor",
        duration_minutes as "durationMinutes",
        description,
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"`,
      params
    );

    sendSuccess(res, result.rows[0], 'Intervention updated');
  } catch (error: any) {
    if (error instanceof ForbiddenError || error instanceof ValidationError || error instanceof NotFoundError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Update intervention error:', error);
    sendError(res, 'Failed to update intervention', 500);
  }
}

export async function deleteIntervention(req: AuthRequest, res: Response) {
  try {
    const counselorId = req.userId!;
    const { id } = req.params;

    const userResult = await query(
      'SELECT role, school_id FROM users WHERE id = $1',
      [counselorId]
    );
    if (userResult.rows.length === 0) {
      throw new ForbiddenError('User not found');
    }
    const user = userResult.rows[0];
    if (user.role !== UserRole.CONSILIER && user.role !== UserRole.ADMIN) {
      throw new ForbiddenError('Only counselors can delete interventions');
    }

    const result = await query(
      'DELETE FROM interventions WHERE id = $1 AND school_id = $2 RETURNING id',
      [id, user.school_id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Intervention not found');
    }

    sendSuccess(res, { id }, 'Intervention deleted');
  } catch (error: any) {
    if (error instanceof ForbiddenError || error instanceof NotFoundError) {
      return sendError(res, error.message, error.statusCode);
    }
    console.error('Delete intervention error:', error);
    sendError(res, 'Failed to delete intervention', 500);
  }
}

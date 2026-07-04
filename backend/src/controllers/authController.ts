import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { query, transaction } from '../database/db';
import { generateToken } from '../middleware/auth';
import { AuthRequest, CreateUserDto, LoginDto, UserRole } from '../types';
import { sendSuccess, sendError } from '../utils/response';
import { ValidationError, UnauthorizedError, NotFoundError } from '../utils/errors';

function normalizeSchoolText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[„""''«»]/g, '')
    .replace(/\s+/g, ' ');
}

async function findExistingSchoolId(schoolName: string, schoolCity: string): Promise<string | null> {
  const schoolsResult = await query('SELECT id, name, city FROM schools');
  const targetName = normalizeSchoolText(schoolName);
  const targetCity = normalizeSchoolText(schoolCity);

  for (const row of schoolsResult.rows) {
    if (
      normalizeSchoolText(row.name) === targetName &&
      normalizeSchoolText(row.city) === targetCity
    ) {
      return row.id as string;
    }
  }

  return null;
}

export async function register(req: Request, res: Response) {
  try {
    const data: CreateUserDto = req.body;

    if (!data.email || !data.password || !data.name || !data.role) {
      throw new ValidationError('Email, password, name, and role are required');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw new ValidationError('Invalid email format');
    }

    if (data.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }

    if (!Object.values(UserRole).includes(data.role)) {
      throw new ValidationError('Invalid role');
    }

    const existingUserResult = await query(
      'SELECT id FROM users WHERE email = $1',
      [data.email.toLowerCase()]
    );

    if (existingUserResult.rows.length > 0) {
      throw new ValidationError('User with this email already exists');
    }

    let schoolId: string | null = null;

    if (data.role !== UserRole.CONSILIER && data.schoolId) {
      schoolId = data.schoolId;
    } else if (data.role !== UserRole.CONSILIER && data.schoolName && data.schoolCity) {
      const normalizedSchoolName = data.schoolName.trim();
      const normalizedSchoolCity = data.schoolCity.trim();

      schoolId = await findExistingSchoolId(normalizedSchoolName, normalizedSchoolCity);

      if (!schoolId) {

        const newSchoolResult = await query(
          'INSERT INTO schools (name, city) VALUES ($1, $2) RETURNING id',
          [normalizedSchoolName, normalizedSchoolCity]
        );
        schoolId = newSchoolResult.rows[0].id;
      }
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(data.password, saltRounds);

    const newUserResult = await transaction(async (client) => {
      let schoolIdFinal = schoolId;
      let registeredWithAccessCodeId: string | null = null;

      if (data.role === UserRole.CONSILIER) {
        const rawCode = data.accessCode != null ? String(data.accessCode).trim() : '';
        if (!rawCode) {
          throw new ValidationError('Access code is required for counselor accounts');
        }

        const accessCodeResult = await client.query(
          `SELECT id, school_id FROM access_codes
           WHERE LOWER(TRIM(code)) = LOWER($1)
             AND is_active = true
             AND used_at IS NULL
             AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
           ORDER BY created_at ASC NULLS LAST, id ASC
           LIMIT 1
           FOR UPDATE`,
          [rawCode]
        );

        if (accessCodeResult.rows.length === 0) {
          throw new ValidationError('Invalid, expired, or already used access code');
        }

        const accessCode = accessCodeResult.rows[0];
        registeredWithAccessCodeId = accessCode.id;

        if (!accessCode.school_id) {
          throw new ValidationError('Access code is not linked to a school');
        }
        schoolIdFinal = accessCode.school_id;
      }

      const ins = await client.query(
        `INSERT INTO users (
          email, password_hash, name, role, gender, age, class, school_id, function, is_active,
          registered_with_access_code_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true, $10)
        RETURNING id, email, name, role, gender, age, class, school_id, function, is_active, created_at, registered_with_access_code_id`,
        [
          data.email.toLowerCase(),
          passwordHash,
          data.name,
          data.role,
          data.gender || null,
          data.age || null,
          data.class || null,
          schoolIdFinal,
          data.function || null,
          registeredWithAccessCodeId,
        ]
      );

      if (registeredWithAccessCodeId) {
        const upd = await client.query(
          `UPDATE access_codes SET used_at = CURRENT_TIMESTAMP WHERE id = $1 AND used_at IS NULL`,
          [registeredWithAccessCodeId]
        );
        if (upd.rowCount === 0) {
          throw new ValidationError('Access code already used');
        }
      }

      return ins;
    });

    const user = newUserResult.rows[0];

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    let school = null;
    if (user.school_id) {
      const schoolResult = await query(
        'SELECT id, name, city FROM schools WHERE id = $1',
        [user.school_id]
      );
      if (schoolResult.rows.length > 0) {
        school = schoolResult.rows[0];
      }
    }

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        gender: user.gender,
        age: user.age,
        class: user.class,
        function: user.function,
        isActive: user.is_active,
        createdAt: user.created_at,
        school,
        registeredWithAccessCodeId: user.registered_with_access_code_id ?? null,
      },
      token,
    }, 'Registration successful', 201);
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return sendError(res, error.message, 400);
    }
    console.error('Register error:', error);
    sendError(res, 'Registration failed', 500);
  }
}

export async function login(req: Request, res: Response) {
  try {
    const data: LoginDto = req.body;

    if (!data.email || !data.password) {
      throw new ValidationError('Email and password are required');
    }

    const userResult = await query(
      `SELECT
        id, email, password_hash, name, role, gender, age, class,
        school_id, function, is_active, created_at,
        registered_with_access_code_id
      FROM users
      WHERE email = $1`,
      [data.email.toLowerCase()]
    );

    if (userResult.rows.length === 0) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const user = userResult.rows[0];

    if (!user.is_active) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    let school = null;
    if (user.school_id) {
      const schoolResult = await query(
        'SELECT id, name, city FROM schools WHERE id = $1',
        [user.school_id]
      );
      if (schoolResult.rows.length > 0) {
        school = schoolResult.rows[0];
      }
    }

    await query(
      'UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    sendSuccess(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        gender: user.gender,
        age: user.age,
        class: user.class,
        function: user.function,
        isActive: user.is_active,
        createdAt: user.created_at,
        school,
        registeredWithAccessCodeId: user.registered_with_access_code_id ?? null,
      },
      token,
    }, 'Login successful');
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return sendError(res, error.message, 400);
    }
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    console.error('Login error:', error);
    sendError(res, 'Login failed', 500);
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const userResult = await query(
      `SELECT
        id, email, name, role, gender, age, class,
        school_id, function, is_active, created_at, updated_at,
        registered_with_access_code_id
      FROM users
      WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    const user = userResult.rows[0];

    let school = null;
    if (user.school_id) {
      const schoolResult = await query(
        'SELECT id, name, city FROM schools WHERE id = $1',
        [user.school_id]
      );
      if (schoolResult.rows.length > 0) {
        school = schoolResult.rows[0];
      }
    }

    sendSuccess(res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      gender: user.gender,
      age: user.age,
      class: user.class,
      function: user.function,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      school,
      registeredWithAccessCodeId: user.registered_with_access_code_id ?? null,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    if (error instanceof NotFoundError) {
      return sendError(res, error.message, 404);
    }
    console.error('GetMe error:', error);
    sendError(res, 'Failed to get user info', 500);
  }
}

export async function changePassword(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    if (!currentPassword || !newPassword) {
      throw new ValidationError('Current password and new password are required');
    }

    if (newPassword.length < 6) {
      throw new ValidationError('New password must be at least 6 characters');
    }

    const userResult = await query(
      'SELECT id, password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    const user = userResult.rows[0];

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);

    if (!isPasswordValid) {
      throw new ValidationError('Current password is incorrect');
    }

    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    await query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newPasswordHash, userId]
    );

    sendSuccess(res, null, 'Password changed successfully');
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return sendError(res, error.message, 400);
    }
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    if (error instanceof NotFoundError) {
      return sendError(res, error.message, 404);
    }
    console.error('ChangePassword error:', error);
    sendError(res, 'Failed to change password', 500);
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const userId = req.userId;
    const data = (req as any).body;

    if (!userId) {
      throw new UnauthorizedError('Not authenticated');
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      params.push(data.name);
    }
    if (data.gender !== undefined) {
      updates.push(`gender = $${paramIndex++}`);
      params.push(data.gender);
    }
    if (data.age !== undefined) {
      updates.push(`age = $${paramIndex++}`);
      params.push(data.age);
    }
    if (data.class !== undefined) {
      updates.push(`class = $${paramIndex++}`);
      params.push(data.class);
    }
    if (data.function !== undefined) {
      updates.push(`function = $${paramIndex++}`);
      params.push(data.function);
    }

    if (updates.length === 0) {
      throw new ValidationError('No fields to update');
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(userId);

    const updateResult = await query(
      `UPDATE users
       SET ${updates.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING
         id, email, name, role, gender, age, class,
         school_id, function, is_active, created_at, updated_at`,
      params
    );

    if (updateResult.rows.length === 0) {
      throw new NotFoundError('User not found');
    }

    const user = updateResult.rows[0];

    let school = null;
    if (user.school_id) {
      const schoolResult = await query(
        'SELECT id, name, city FROM schools WHERE id = $1',
        [user.school_id]
      );
      if (schoolResult.rows.length > 0) {
        school = schoolResult.rows[0];
      }
    }

    sendSuccess(res, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      gender: user.gender,
      age: user.age,
      class: user.class,
      function: user.function,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      school,
    }, 'Profile updated');
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return sendError(res, error.message, 400);
    }
    if (error instanceof UnauthorizedError) {
      return sendError(res, error.message, 401);
    }
    if (error instanceof NotFoundError) {
      return sendError(res, error.message, 404);
    }
    console.error('UpdateProfile error:', error);
    sendError(res, 'Failed to update profile', 500);
  }
}

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../../config/db.js';
import { loginSchema, createStaffSchema } from './auth.validation.js';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password } = parsed.data;

    const result = await query(
      `SELECT id, full_name, email, password_hash, role, designation_bn, designation_en, is_active
       FROM users WHERE email = $1 LIMIT 1`,
      [email.toLowerCase()]
    );

    const user = result.rows[0];

    if (!user || !user.is_active) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or account inactive',
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'] }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          role: user.role,
          designation_bn: user.designation_bn,
          designation_en: user.designation_en,
        },
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await query(
      `SELECT id, full_name, email, role, designation_bn, designation_en, is_active, created_at
       FROM users WHERE id = $1`,
      [req.user?.userId]
    );

    if (!result.rows[0]) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('GetMe error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createStaff = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createStaffSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { full_name, email, password, role, designation_bn, designation_en } = parsed.data;

    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      res.status(409).json({ success: false, message: 'Email already exists' });
      return;
    }

    const password_hash = await bcrypt.hash(password, 12);

    const inserted = await query(
      `INSERT INTO users (full_name, email, password_hash, role, designation_bn, designation_en)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, role, designation_bn, designation_en, created_at`,
      [full_name, email.toLowerCase(), password_hash, role, designation_bn || null, designation_en || null]
    );

    res.status(201).json({
      success: true,
      message: `${role} account created successfully`,
      data: inserted.rows[0],
    });
  } catch (error) {
    console.error('CreateStaff error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
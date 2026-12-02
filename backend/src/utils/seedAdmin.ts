import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';

export const seedDefaultAdmin = async (): Promise<void> => {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@scjm.org';
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@1234';

  const existing = await query('SELECT id FROM users WHERE email = $1', [adminEmail]);
  if (existing.rows.length > 0) return;

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await query(
    `INSERT INTO users (full_name, email, password_hash, role, designation_bn, designation_en)
     VALUES ($1, $2, $3, 'ADMIN', $4, $5)`,
    [
      'SCJM Super Admin',
      adminEmail,
      passwordHash,
      'প্রধান অ্যাডমিন',
      'Super Admin',
    ]
  );

  console.log(`✅ Default Admin seeded: ${adminEmail}`);
};
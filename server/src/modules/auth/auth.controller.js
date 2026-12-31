import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from './admin.model.js';
import { env } from '../../config/env.js';
import { HttpError } from '../../shared/utils/httpError.js';
import { Validator } from '../../shared/utils/validate.js';

// Pre-computed hash so unknown emails take the same time as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new HttpError(401, 'Invalid email or password');
  }
  const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
  const ok = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);
  if (!admin || !ok) throw new HttpError(401, 'Invalid email or password');
  const token = jwt.sign({ sub: String(admin._id), role: admin.role }, env.jwtSecret, { expiresIn: '8h' });
  res.json({ token, admin: admin.toJSON() });
}

export const me = (req, res) => res.json({ admin: req.admin.toJSON() });

export async function changePassword(req, res) {
  const v = new Validator(req.body);
  const b = v.body;
  const current = typeof b.currentPassword === 'string' ? b.currentPassword : '';
  const next = typeof b.newPassword === 'string' ? b.newPassword : '';
  if (!current) v.fail('currentPassword', 'Current password is required');
  if (!next) v.fail('newPassword', 'New password is required');
  else if (next.length < 10) v.fail('newPassword', 'New password must be at least 10 characters');
  else if (Buffer.byteLength(next) > 72) v.fail('newPassword', 'New password must be at most 72 bytes');
  else if (next === current) v.fail('newPassword', 'New password must be different from the current password');
  v.done();
  const admin = await Admin.findById(req.admin._id);
  if (!admin || !(await bcrypt.compare(current, admin.passwordHash))) {
    throw new HttpError(400, 'Validation failed', { currentPassword: 'Current password is incorrect' });
  }
  admin.passwordHash = await bcrypt.hash(next, 12);
  await admin.save();
  res.json({ message: 'Password changed' });
}

import jwt from 'jsonwebtoken';
import Admin from '../../modules/auth/admin.model.js';
import { env } from '../../config/env.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';

export const requireAdmin = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new HttpError(401, 'Authentication required');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }
  const admin = await Admin.findById(payload.sub);
  if (!admin) throw new HttpError(401, 'Invalid or expired token');
  req.admin = admin;
  next();
});

// For future role-based access.
export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.admin?.role) ? next() : next(new HttpError(403, 'Forbidden'));

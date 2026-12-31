import { loginLimiter, passwordLimiter } from '../../shared/middleware/protection.js';
import { asyncHandler as h } from '../../shared/utils/httpError.js';
import * as ctl from './auth.controller.js';

export function publicRoutes(r, { loginMax }) {
  r.post('/admin/login', loginLimiter(loginMax), h(ctl.login));
}
export function adminRoutes(a, { loginMax }) {
  a.get('/me', ctl.me);
  a.post('/change-password', passwordLimiter(loginMax), h(ctl.changePassword));
}

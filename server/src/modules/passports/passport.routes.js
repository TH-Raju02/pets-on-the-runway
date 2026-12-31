import { publicLimiter } from '../../shared/middleware/protection.js';
import { asyncHandler as h } from '../../shared/utils/httpError.js';
import * as ctl from './passport.controller.js';

export function publicRoutes(r) {
  r.get('/passports/:token', publicLimiter(120), h(ctl.verifyPassport));
}
export function adminRoutes(a) {
  a.post('/bookings/:id/passports', h(ctl.issuePassports));
  a.get('/bookings/:id/passports/:n/pdf', h(ctl.downloadPassport));
}

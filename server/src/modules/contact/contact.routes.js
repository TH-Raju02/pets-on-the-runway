import { honeypot } from '../../shared/middleware/protection.js';
import { asyncHandler as h } from '../../shared/utils/httpError.js';
import * as ctl from './contact.controller.js';

export function publicRoutes(r, { limiter }) {
  r.post('/contact', limiter, honeypot(ctl.fakeContact), h(ctl.createContact));
}

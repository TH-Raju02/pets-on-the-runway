import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAdmin } from './shared/middleware/auth.js';
import { publicLimiter } from './shared/middleware/protection.js';
import * as auth from './modules/auth/auth.routes.js';
import * as bookings from './modules/bookings/bookings.routes.js';
import * as applications from './modules/applications/applications.routes.js';
import * as contact from './modules/contact/contact.routes.js';
import * as content from './modules/content/content.routes.js';
import * as passports from './modules/passports/passport.routes.js';
import * as dashboard from './modules/dashboard/dashboard.routes.js';

// Every feature lives in src/modules/<name>/ and contributes public and/or admin routes here.
export function buildRouter({ publicMax = 10, loginMax = 5 } = {}) {
  const r = Router();
  const ctx = { limiter: publicLimiter(publicMax), loginMax };

  r.get('/health', (_req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

  const a = Router();
  a.use(requireAdmin);
  for (const m of [auth, bookings, applications, contact, content, passports, dashboard]) {
    m.publicRoutes?.(r, ctx);
    m.adminRoutes?.(a, ctx);
  }
  r.use('/admin', a);
  return r;
}

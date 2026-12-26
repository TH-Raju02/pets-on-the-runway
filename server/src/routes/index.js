import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/httpError.js';
import { requireAdmin } from '../middleware/auth.js';
import { publicLimiter, loginLimiter, honeypot } from '../middleware/protection.js';
import * as pub from '../controllers/publicController.js';
import * as admin from '../controllers/adminController.js';

export function buildRouter({ publicMax = 10, loginMax = 5 } = {}) {
  const r = Router();
  const limiter = publicLimiter(publicMax);
  const h = asyncHandler;

  r.get('/health', (_req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));

  r.post('/bookings', limiter, honeypot(pub.fakeReference('POR')), h(pub.createBooking));
  r.post('/breeders', limiter, honeypot(pub.fakeReference('BRD')), h(pub.createBreeder));
  r.post('/nannies', limiter, honeypot(pub.fakeReference('NAN')), h(pub.createNanny));
  r.post('/contact', limiter, honeypot(pub.fakeContact), h(pub.createContact));

  r.post('/admin/login', loginLimiter(loginMax), h(admin.login));

  const a = Router();
  a.use(requireAdmin);
  a.get('/me', admin.me);
  a.get('/stats', h(admin.stats));
  a.get('/bookings', h(admin.listBookings));
  a.get('/bookings/export.csv', h(admin.exportBookingsCsv));
  a.get('/breeders/export.csv', h(admin.exportBreedersCsv));
  a.get('/nannies/export.csv', h(admin.exportNanniesCsv));
  a.get('/photos/:id', h(admin.getPhoto));
  a.get('/bookings/:id', h(admin.getBooking));
  a.patch('/bookings/:id', h(admin.patchBooking));
  for (const [path, hd] of [['breeders', admin.breeders], ['nannies', admin.nannies]]) {
    a.get(`/${path}`, h(hd.list));
    a.get(`/${path}/:id`, h(hd.get));
    a.patch(`/${path}/:id`, h(hd.patch));
  }
  r.use('/admin', a);
  return r;
}

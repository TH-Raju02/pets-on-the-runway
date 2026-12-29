import { Router } from 'express';
import mongoose from 'mongoose';
import { asyncHandler } from '../utils/httpError.js';
import { requireAdmin } from '../middleware/auth.js';
import { publicLimiter, loginLimiter, passwordLimiter, honeypot } from '../middleware/protection.js';
import * as content from '../controllers/contentController.js';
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

  r.get('/passports/:token', publicLimiter(120), h(pub.verifyPassport));
  r.get('/content', h(content.publicContent));
  r.get('/reviews/:id/photo', h(content.publicReviewPhoto));

  r.post('/admin/login', loginLimiter(loginMax), h(admin.login));

  const a = Router();
  a.use(requireAdmin);
  a.get('/me', admin.me);
  a.post('/change-password', passwordLimiter(loginMax), h(admin.changePassword));

  a.get('/content/:key', h(content.getContent));
  a.put('/content/:key', h(content.putContent));
  a.get('/faqs', h(content.listFaqs));
  a.post('/faqs', h(content.createFaq));
  a.post('/faqs/reorder', h(content.reorderFaqs));
  a.patch('/faqs/:id', h(content.patchFaq));
  a.delete('/faqs/:id', h(content.deleteFaq));
  a.get('/reviews', h(content.listReviews));
  a.post('/reviews', h(content.createReview));
  a.get('/reviews/:id/photo', h(content.adminReviewPhoto));
  a.patch('/reviews/:id', h(content.patchReview));
  a.delete('/reviews/:id', h(content.deleteReview));
  a.get('/stats', h(admin.stats));
  a.get('/bookings', h(admin.listBookings));
  a.get('/bookings/export.csv', h(admin.exportBookingsCsv));
  a.get('/breeders/export.csv', h(admin.exportBreedersCsv));
  a.get('/nannies/export.csv', h(admin.exportNanniesCsv));
  a.get('/photos/:id', h(admin.getPhoto));
  a.get('/bookings/:id', h(admin.getBooking));
  a.patch('/bookings/:id', h(admin.patchBooking));
  a.post('/bookings/:id/passports', h(admin.issuePassports));
  a.get('/bookings/:id/passports/:n/pdf', h(admin.downloadPassport));
  for (const [path, hd] of [['breeders', admin.breeders], ['nannies', admin.nannies]]) {
    a.get(`/${path}`, h(hd.list));
    a.get(`/${path}/:id`, h(hd.get));
    a.patch(`/${path}/:id`, h(hd.patch));
  }
  r.use('/admin', a);
  return r;
}

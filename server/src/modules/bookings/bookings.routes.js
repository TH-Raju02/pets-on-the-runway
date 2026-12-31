import { honeypot } from '../../shared/middleware/protection.js';
import { asyncHandler as h } from '../../shared/utils/httpError.js';
import { fakeReference } from '../../shared/utils/reference.js';
import * as pub from './bookings.public.controller.js';
import * as admin from './bookings.admin.controller.js';
import { exportBookingsCsv } from './bookings.export.js';

export function publicRoutes(r, { limiter }) {
  r.post('/bookings', limiter, honeypot(fakeReference('POR')), h(pub.createBooking));
}
export function adminRoutes(a) {
  a.get('/bookings', h(admin.listBookings));
  a.get('/bookings/export.csv', h(exportBookingsCsv));
  a.get('/photos/:id', h(admin.getPhoto));
  a.get('/bookings/:id', h(admin.getBooking));
  a.patch('/bookings/:id', h(admin.patchBooking));
}

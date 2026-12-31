import Booking from './booking.model.js';
import Photo from './photo.model.js';
import { BOOKING_STATUSES } from '../../config/constants.js';
import { HttpError } from '../../shared/utils/httpError.js';
import { Validator } from '../../shared/utils/validate.js';
import { paged, safeId } from '../../shared/utils/listing.js';
import { bookingFilter } from './bookings.query.js';

export async function listBookings(req, res) {
  res.json(await paged(Booking, bookingFilter(req.query), req.query, ['createdAt', 'updatedAt', 'preferredTravelDate', 'status', 'reference']));
}

export async function getPhoto(req, res) {
  const ph = await Photo.findById(safeId(req.params.id));
  if (!ph) throw new HttpError(404, 'Photo not found');
  res.set('Content-Type', ph.contentType);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, max-age=3600');
  res.send(ph.data);
}

export async function getBooking(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  res.json(doc.toJSON());
}

export async function patchBooking(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  const v = new Validator(req.body);
  const b = v.body;
  const status = v.oneOf(b, 'status', BOOKING_STATUSES, { label: 'Status', required: false });
  const deposit = v.bool(b, 'depositReceived', { label: 'depositReceived' });
  const notes = b.adminNotes === undefined ? undefined : v.str(b, 'adminNotes', { label: 'Admin notes', required: false, max: 5000 });
  v.done();

  if (status && status !== doc.status) {
    doc.status = status;
    doc.statusHistory.push({ status, changedAt: new Date(), changedBy: req.admin.email });
  }
  if (status === 'Deposit Received') {
    doc.depositReceived = true;
    doc.depositReceivedAt = doc.depositReceivedAt || new Date();
  } else if (deposit === true) {
    doc.depositReceived = true;
    doc.depositReceivedAt = doc.depositReceivedAt || new Date();
  } else if (deposit === false) {
    doc.depositReceived = false;
    doc.depositReceivedAt = null;
  }
  if (notes !== undefined) doc.adminNotes = notes;
  await doc.save();
  res.json(doc.toJSON());
}

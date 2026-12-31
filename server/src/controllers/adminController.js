import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import Booking from '../models/Booking.js';
import Breeder from '../models/Breeder.js';
import Nanny from '../models/Nanny.js';
import Photo from '../models/Photo.js';
import { toCsv, day } from '../utils/csv.js';
import { env } from '../config/env.js';
import { ensurePassportIds, passportPdfFor } from '../services/passportService.js';
import { sendPassportsEmail, sendAdminAlert } from '../services/emailService.js';
import { BOOKING_STATUSES, APPLICATION_STATUSES, TRANSPORT_METHODS, FLIGHT_OPTIONS } from '../config/constants.js';
import { HttpError } from '../utils/httpError.js';
import { Validator } from '../utils/validate.js';
import { parsePaging, searchRegex, pagedResult, parseDay } from '../utils/query.js';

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

const safeId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return id;
};

export async function stats(_req, res) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const [nb, nbr, nn, nwb, nwbr, nwn, byStatus] = await Promise.all([
    Booking.countDocuments(), Breeder.countDocuments(), Nanny.countDocuments(),
    Booking.countDocuments({ createdAt: { $gte: weekAgo } }),
    Breeder.countDocuments({ createdAt: { $gte: weekAgo } }),
    Nanny.countDocuments({ createdAt: { $gte: weekAgo } }),
    Booking.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const bookingsByStatus = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, 0]));
  for (const r of byStatus) if (r._id in bookingsByStatus) bookingsByStatus[r._id] = r.n;

  const [rb, rbr, rn] = await Promise.all([
    Booking.find().sort('-createdAt').limit(10).lean(),
    Breeder.find().sort('-createdAt').limit(10).lean(),
    Nanny.find().sort('-createdAt').limit(10).lean(),
  ]);
  const recentActivity = [
    ...rb.map((b) => ({ type: 'booking', id: String(b._id), reference: b.reference, title: `${b.customer.fullName}: ${b.pets.map((p) => p.name).join(', ')}`, status: b.status, createdAt: b.createdAt })),
    ...rbr.map((b) => ({ type: 'breeder', id: String(b._id), reference: b.reference, title: b.businessName, status: b.status, createdAt: b.createdAt })),
    ...rn.map((n) => ({ type: 'nanny', id: String(n._id), reference: n.reference, title: n.fullName, status: n.status, createdAt: n.createdAt })),
  ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);

  const startOfToday = new Date(); startOfToday.setUTCHours(0, 0, 0, 0);
  const in30 = new Date(startOfToday.getTime() + 31 * 24 * 3600 * 1000);
  const up = await Booking.find({
    status: { $in: ['Booked', 'Deposit Received', 'Awaiting Confirmation'] },
    preferredTravelDate: { $gte: startOfToday, $lt: in30 },
  }).sort('preferredTravelDate').limit(10).lean();
  const upcomingDeliveries = up.map((b) => ({
    id: String(b._id), reference: b.reference, customerName: b.customer.fullName, petNames: b.pets.map((p) => p.name),
    preferredTravelDate: b.preferredTravelDate,
    route: `${b.pickup.airport} ${b.pickup.city} -> ${b.dropoff.airport} ${b.dropoff.city}`,
    status: b.status,
  }));

  res.json({
    counts: { bookings: nb, breeders: nbr, nannies: nn },
    bookingsByStatus,
    newThisWeek: { bookings: nwb, breeders: nwbr, nannies: nwn },
    recentActivity,
    upcomingDeliveries,
  });
}

async function paged(Model, filter, q, sortable) {
  const { page, limit, sort } = parsePaging(q, sortable);
  const [docs, total] = await Promise.all([
    Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Model.countDocuments(filter),
  ]);
  return pagedResult(docs.map((d) => d.toJSON()), page, limit, total);
}

const orSearch = (q, fields) => {
  const re = searchRegex(q.search);
  return re ? { $or: fields.map((f) => ({ [f]: re })) } : {};
};

export async function listBookings(req, res) {
  res.json(await paged(Booking, bookingFilter(req.query), req.query, ['createdAt', 'updatedAt', 'preferredTravelDate', 'status', 'reference']));
}

const BREEDER_SEARCH = ['reference', 'businessName', 'contactName', 'email', 'phone', 'pickupLocations', 'websiteOrSocial'];
const NANNY_SEARCH = ['reference', 'fullName', 'email', 'phone', 'homeAirport'];
const bookingFilter = (q) => {
  const filter = orSearch(q, ['reference', 'customer.fullName', 'customer.email', 'customer.phone', 'pets.name',
    'pickup.city', 'pickup.airport', 'dropoff.city', 'dropoff.airport']);
  if (BOOKING_STATUSES.includes(q.status)) filter.status = q.status;
  if (TRANSPORT_METHODS.includes(q.transportMethod)) filter.transportMethod = q.transportMethod;
  if (FLIGHT_OPTIONS.includes(q.flightOption)) filter.flightOption = q.flightOption;
  const from = parseDay(q.from, false);
  const to = parseDay(q.to, true);
  if (from || to) filter.preferredTravelDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  return filter;
};

function sendCsv(res, name, columns, rows) {
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="${name}-${day(new Date())}.csv"`);
  res.send(toCsv(columns, rows));
}

export async function exportBookingsCsv(req, res) {
  const rows = await Booking.find(bookingFilter(req.query)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'bookings', [
    { header: 'Reference', value: (b) => b.reference },
    { header: 'Submitted', value: (b) => day(b.createdAt) },
    { header: 'Status', value: (b) => b.status },
    { header: 'Customer', value: (b) => b.customer.fullName },
    { header: 'Email', value: (b) => b.customer.email },
    { header: 'Phone', value: (b) => b.customer.phone },
    { header: 'Pets', value: (b) => b.pets.map((p) => `${p.name} (${p.animalType}${p.breed ? `, ${p.breed}` : ''}, ${p.weightLbs} lbs)`).join('; ') },
    { header: 'Sex / color', value: (b) => b.pets.map((p) => `${p.name}: ${[p.sex, p.color].filter(Boolean).join(' / ') || '-'}`).join('; ') },
    { header: 'Microchip', value: (b) => b.pets.map((p) => `${p.name}: ${p.microchipNumber || '-'}`).join('; ') },
    { header: 'Service animal', value: (b) => b.pets.map((p) => `${p.name}: ${p.serviceAnimal ? 'Yes' : 'No'}`).join('; ') },
    { header: 'Pickup', value: (b) => `${b.pickup.airport}, ${b.pickup.city}` },
    { header: 'Drop-off', value: (b) => `${b.dropoff.airport}, ${b.dropoff.city}` },
    { header: 'Travel date', value: (b) => day(b.preferredTravelDate) },
    { header: 'Date flexible', value: (b) => (b.dateFlexible ? 'Yes' : 'No') },
    { header: 'Transport', value: (b) => b.transportMethod },
    { header: 'Flight option', value: (b) => b.flightOption || '' },
    { header: 'Deposit received', value: (b) => (b.depositReceived ? 'Yes' : 'No') },
    { header: 'Deposit date', value: (b) => day(b.depositReceivedAt) },
    { header: 'Special instructions', value: (b) => b.specialInstructions },
    { header: 'Admin notes', value: (b) => b.adminNotes },
  ], rows);
}

const appFilter = (q, fields) => {
  const filter = orSearch(q, fields);
  if (APPLICATION_STATUSES.includes(q.status)) filter.status = q.status;
  return filter;
};
const appCols = [
  { header: 'Reference', value: (a) => a.reference },
  { header: 'Submitted', value: (a) => day(a.createdAt) },
  { header: 'Status', value: (a) => a.status },
];

export async function exportBreedersCsv(req, res) {
  const rows = await Breeder.find(appFilter(req.query, BREEDER_SEARCH)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'breeder-applications', [...appCols,
    { header: 'Business', value: (a) => a.businessName },
    { header: 'Contact', value: (a) => a.contactName },
    { header: 'Email', value: (a) => a.email },
    { header: 'Phone', value: (a) => a.phone },
    { header: 'Website/social', value: (a) => a.websiteOrSocial },
    { header: 'Animals', value: (a) => a.animalTypes.join('; ') },
    { header: 'Volume', value: (a) => a.averageTransportVolume },
    { header: 'Pickup locations', value: (a) => a.pickupLocations },
    { header: 'Frequency', value: (a) => a.transportFrequency },
    { header: 'Notes', value: (a) => a.notes },
    { header: 'Admin notes', value: (a) => a.adminNotes },
  ], rows);
}

export async function exportNanniesCsv(req, res) {
  const rows = await Nanny.find(appFilter(req.query, NANNY_SEARCH)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'flight-nanny-applications', [...appCols,
    { header: 'Name', value: (a) => a.fullName },
    { header: 'Email', value: (a) => a.email },
    { header: 'Phone', value: (a) => a.phone },
    { header: 'Home airport', value: (a) => a.homeAirport },
    { header: 'Availability', value: (a) => a.travelAvailability },
    { header: 'Airline experience', value: (a) => a.airlineTravelExperience },
    { header: 'Pet handling experience', value: (a) => a.petHandlingExperience },
    { header: 'Qualifications/references', value: (a) => a.qualificationsOrReferences },
    { header: 'Notes', value: (a) => a.notes },
    { header: 'Admin notes', value: (a) => a.adminNotes },
  ], rows);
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

function applicationHandlers(Model, searchFields, label) {
  return {
    list: async (req, res) => {
      const filter = orSearch(req.query, searchFields);
      if (APPLICATION_STATUSES.includes(req.query.status)) filter.status = req.query.status;
      res.json(await paged(Model, filter, req.query, ['createdAt', 'updatedAt', 'status', 'reference']));
    },
    get: async (req, res) => {
      const doc = await Model.findById(safeId(req.params.id));
      if (!doc) throw new HttpError(404, `${label} not found`);
      res.json(doc.toJSON());
    },
    patch: async (req, res) => {
      const doc = await Model.findById(safeId(req.params.id));
      if (!doc) throw new HttpError(404, `${label} not found`);
      const v = new Validator(req.body);
      const status = v.oneOf(v.body, 'status', APPLICATION_STATUSES, { label: 'Status', required: false });
      const notes = v.body.adminNotes === undefined ? undefined : v.str(v.body, 'adminNotes', { label: 'Admin notes', required: false, max: 5000 });
      v.done();
      if (status) doc.status = status;
      if (notes !== undefined) doc.adminNotes = notes;
      await doc.save();
      res.json(doc.toJSON());
    },
  };
}

export const breeders = applicationHandlers(Breeder, BREEDER_SEARCH, 'Breeder application');
export const nannies = applicationHandlers(Nanny, NANNY_SEARCH, 'Nanny application');

// ---- Pet Traveler Passports ----
// Issue (or regenerate) passports for every pet on a booking; needs the deposit marked as received.
export async function issuePassports(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  const v = new Validator(req.body);
  const nanny = v.str(v.body, 'flightNannyName', { label: 'Flight nanny name', max: 80 });
  const send = v.bool(v.body, 'sendEmail', { label: 'sendEmail' });
  const petNumber = v.body.petNumber === undefined ? undefined : Number(v.body.petNumber);
  if (petNumber !== undefined && !(Number.isInteger(petNumber) && petNumber >= 1 && petNumber <= doc.pets.length)) v.fail('petNumber', 'Unknown pet number');
  v.done();
  if (!doc.depositReceived) throw new HttpError(400, 'Mark the deposit as received before issuing passports.');
  if (doc.status === 'Cancelled') throw new HttpError(400, 'This booking is cancelled.');

  doc.flightNannyName = nanny;
  ensurePassportIds(doc);
  doc.passportIssuedAt = doc.passportIssuedAt || new Date();
  doc.passportIssuedBy = req.admin.email;
  await doc.save();

  let passportEmail = 'skipped';
  if (send !== false) {
    const files = [];
    const which = petNumber ? [petNumber - 1] : doc.pets.map((_p, i) => i);
    for (const i of which) files.push(await passportPdfFor(doc, i));
    const ok = await sendPassportsEmail(doc, files);
    passportEmail = ok ? 'sent' : 'not-sent';
    doc.passportEmail = { status: ok ? 'sent' : 'failed', at: new Date(), to: doc.customer.email };
    await doc.save();
    if (!ok) {
      sendAdminAlert(`Passport email FAILED for ${doc.reference}`, [
        `The passport email to ${doc.customer.email} could not be sent.`,
        'Open the booking in the admin dashboard, download the PDFs, and use Regenerate & email to try again.',
        'If this keeps failing, check the email (SMTP/Brevo) settings.',
      ]);
    }
  }
  res.json({ ...doc.toJSON(), passportEmail });
}

export async function downloadPassport(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  const idx = Number(req.params.n) - 1;
  if (!Number.isInteger(idx) || !doc.passports.some((p) => p.petIndex === idx)) throw new HttpError(404, 'Passport not issued yet');
  const file = await passportPdfFor(doc, idx);
  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, no-store');
  res.send(file.content);
}

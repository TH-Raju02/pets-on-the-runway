import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import Booking from '../models/Booking.js';
import Breeder from '../models/Breeder.js';
import Nanny from '../models/Nanny.js';
import { env } from '../config/env.js';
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
  const q = req.query;
  const filter = orSearch(q, ['reference', 'customer.fullName', 'customer.email', 'customer.phone', 'pets.name',
    'pickup.city', 'pickup.airport', 'dropoff.city', 'dropoff.airport']);
  if (BOOKING_STATUSES.includes(q.status)) filter.status = q.status;
  if (TRANSPORT_METHODS.includes(q.transportMethod)) filter.transportMethod = q.transportMethod;
  if (FLIGHT_OPTIONS.includes(q.flightOption)) filter.flightOption = q.flightOption;
  // from/to filter on preferredTravelDate (inclusive days)
  const from = parseDay(q.from, false);
  const to = parseDay(q.to, true);
  if (from || to) filter.preferredTravelDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  res.json(await paged(Booking, filter, q, ['createdAt', 'updatedAt', 'preferredTravelDate', 'status', 'reference']));
}

export const exportBookingsCsv = (_req, res) => res.status(501).json({ message: 'CSV export is planned for Milestone 2' });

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

export const breeders = applicationHandlers(Breeder, ['reference', 'businessName', 'contactName', 'email', 'phone', 'pickupLocations', 'websiteOrSocial'], 'Breeder application');
export const nannies = applicationHandlers(Nanny, ['reference', 'fullName', 'email', 'phone', 'homeAirport'], 'Nanny application');

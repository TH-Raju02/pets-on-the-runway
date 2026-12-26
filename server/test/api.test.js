import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const { env } = await import('../src/config/env.js');
env.jwtSecret = 'test-secret';
const { createApp } = await import('../src/app.js');
const { default: Admin } = await import('../src/models/Admin.js');
const { default: Booking } = await import('../src/models/Booking.js');

let mongod, api, token;

const futureDate = (days = 10) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const validBooking = (over = {}) => ({
  customer: { fullName: 'Jane Doe', email: 'Jane@Example.com', phone: '+1 555 123 4567' },
  pets: [{ name: 'Luna', dateOfBirth: '2022-03-01', animalType: 'Dog', breed: 'Frenchie', weightLbs: 12.5 }],
  carrier: { length: 18, width: 11, height: 11, unit: 'in' },
  pickup: { airport: 'LAX', city: 'Los Angeles' },
  dropoff: { airport: 'JFK', city: 'New York' },
  preferredTravelDate: futureDate(),
  dateFlexible: true,
  transportMethod: 'Air',
  flightOption: 'Standby',
  specialInstructions: 'Nervous flyer',
  acknowledgements: { standbyDisclaimer: true, paymentTerms: true },
  website_url: '',
  ...over,
});

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri('por-test'));
  await Admin.create({ email: 'admin@test.com', name: 'Admin', passwordHash: await bcrypt.hash('Passw0rd!!', 4) });
  api = request(createApp({ publicMax: 1000, loginMax: 5 }));
  const res = await api.post('/api/admin/login').send({ email: 'admin@test.com', password: 'Passw0rd!!' });
  token = res.body.token;
});
after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
const auth = () => ({ Authorization: `Bearer ${token}` });

test('health reports db connected', async () => {
  const res = await api.get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok', db: 'connected' });
});

test('valid booking is saved and returned to an authenticated admin', async () => {
  const res = await api.post('/api/bookings').send(validBooking());
  assert.equal(res.status, 201);
  assert.equal(res.body.message, 'Booking request received');
  assert.match(res.body.reference, /^POR-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);

  assert.equal((await api.get('/api/admin/bookings')).status, 401);

  const list = await api.get('/api/admin/bookings?search=luna').set(auth());
  assert.equal(list.status, 200);
  assert.equal(list.body.total, 1);
  assert.equal(list.body.totalPages, 1);
  const item = list.body.items[0];
  assert.equal(item.reference, res.body.reference);
  assert.equal(item.customer.email, 'jane@example.com');
  assert.equal(item.status, 'New Request');
  assert.equal(item.statusHistory[0].status, 'New Request');
  assert.equal(item.pets[0].photoUrl, null);
  assert.equal(item.passportIssuedAt, null);
  assert.ok(item.id && !item._id && item.acknowledgements.acceptedAt);

  const one = await api.get(`/api/admin/bookings/${item.id}`).set(auth());
  assert.equal(one.status, 200);
  assert.equal(one.body.reference, res.body.reference);

  assert.equal((await api.get('/api/admin/bookings?search=zzzz').set(auth())).body.total, 0);
  assert.equal((await api.get('/api/admin/bookings?search=new%20york&transportMethod=Air').set(auth())).body.total, 1);
  assert.equal((await api.get('/api/admin/bookings?search=(.*').set(auth())).status, 200);
});

test('invalid booking returns the contract 400 shape', async () => {
  const res = await api.post('/api/bookings').send(validBooking({
    customer: { fullName: '', email: 'nope', phone: '12' },
    pets: [],
    preferredTravelDate: '2020-01-01',
    flightOption: undefined,
    acknowledgements: { standbyDisclaimer: false, paymentTerms: false },
  }));
  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Validation failed');
  for (const k of ['customer.fullName', 'customer.email', 'customer.phone', 'pets', 'preferredTravelDate', 'flightOption',
    'acknowledgements.standbyDisclaimer', 'acknowledgements.paymentTerms']) {
    assert.equal(typeof res.body.errors[k], 'string', `missing error for ${k}`);
  }
  assert.equal(res.body.errors['customer.email'], 'Enter a valid email address');
  assert.equal(await Booking.countDocuments(), 1);
});

test('Ground booking ignores flightOption and does not need the standby disclaimer', async () => {
  const res = await api.post('/api/bookings').send(validBooking({
    transportMethod: 'Ground', flightOption: 'Standby', acknowledgements: { standbyDisclaimer: false, paymentTerms: true },
  }));
  assert.equal(res.status, 201);
  const doc = await Booking.findOne({ reference: res.body.reference });
  assert.equal(doc.flightOption, undefined);
});

test('login failure returns 401 and repeated failures are rate limited', async () => {
  const bad = await api.post('/api/admin/login').send({ email: 'admin@test.com', password: 'wrong' });
  assert.equal(bad.status, 401);
  assert.deepEqual(bad.body, { message: 'Invalid email or password' });
  assert.equal((await api.post('/api/admin/login').send({ email: 'ghost@test.com', password: 'x' })).status, 401);
  assert.equal((await api.get('/api/admin/me').set({ Authorization: 'Bearer junk' })).status, 401);
  const me = await api.get('/api/admin/me').set(auth());
  assert.equal(me.body.admin.email, 'admin@test.com');
  assert.equal(me.body.admin.passwordHash, undefined);

  let last;
  for (let i = 0; i < 6; i++) last = await api.post('/api/admin/login').send({ email: 'victim@test.com', password: 'nope' });
  assert.equal(last.status, 429);
});

test('honeypot returns fake success and stores nothing', async () => {
  const before = await Booking.countDocuments();
  const res = await api.post('/api/bookings').send(validBooking({ website_url: 'http://spam.example' }));
  assert.equal(res.status, 201);
  assert.match(res.body.reference, /^POR-/);
  assert.equal(await Booking.countDocuments(), before);
  const c = await api.post('/api/contact').send({ name: 'Bot', email: 'b@b.com', message: 'hi', website_url: 'x' });
  assert.equal(c.status, 201);
  assert.equal(await mongoose.connection.collection('contactmessages').countDocuments(), 0);
});

test('status patch with Deposit Received sets deposit fields and history', async () => {
  const id = (await api.get('/api/admin/bookings').set(auth())).body.items[0].id;
  const res = await api.patch(`/api/admin/bookings/${id}`).set(auth()).send({ status: 'Deposit Received', adminNotes: 'Paid by Zelle' });
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'Deposit Received');
  assert.equal(res.body.depositReceived, true);
  assert.ok(res.body.depositReceivedAt);
  assert.equal(res.body.adminNotes, 'Paid by Zelle');
  assert.deepEqual(res.body.statusHistory.map((h) => h.status), ['New Request', 'Deposit Received']);
  assert.equal(res.body.statusHistory[1].changedBy, 'admin@test.com');

  const bad = await api.patch(`/api/admin/bookings/${id}`).set(auth()).send({ status: 'Pending' });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.status);
  assert.equal((await api.get('/api/admin/bookings/not-an-id').set(auth())).status, 404);
});

test('breeder, nanny and contact submissions work end to end, plus stats', async () => {
  const br = await api.post('/api/breeders').send({
    businessName: 'Happy Pups', contactName: 'Sam', email: 'sam@pups.com', phone: '555-123-9999', animalTypes: ['Dog'],
    averageTransportVolume: '4 per month', pickupLocations: 'Texas', transportFrequency: 'Monthly',
  });
  assert.equal(br.status, 201);
  assert.match(br.body.reference, /^BRD-/);
  assert.equal((await api.post('/api/breeders').send({ businessName: 'x' })).status, 400);

  const nn = await api.post('/api/nannies').send({
    fullName: 'Nina Nanny', email: 'nina@x.com', phone: '5551234567', homeAirport: 'DFW', travelAvailability: 'Weekends',
    airlineTravelExperience: '5 years', petHandlingExperience: 'Vet tech', qualificationsOrReferences: 'USDA',
  });
  assert.equal(nn.status, 201);
  assert.match(nn.body.reference, /^NAN-/);

  const ct = await api.post('/api/contact').send({ name: 'Al', email: 'al@x.com', message: 'Hello' });
  assert.deepEqual(ct.body, { message: 'Message received' });

  const list = await api.get('/api/admin/breeders?search=happy&status=New').set(auth());
  assert.equal(list.body.total, 1);
  const patched = await api.patch(`/api/admin/breeders/${list.body.items[0].id}`).set(auth()).send({ status: 'Approved' });
  assert.equal(patched.body.status, 'Approved');
  const nl = await api.get('/api/admin/nannies').set(auth());
  assert.equal(nl.body.items[0].fullName, 'Nina Nanny');

  const stats = (await api.get('/api/admin/stats').set(auth())).body;
  assert.deepEqual(stats.counts, { bookings: 2, breeders: 1, nannies: 1 });
  assert.equal(stats.bookingsByStatus['Deposit Received'], 1);
  assert.equal(stats.bookingsByStatus['New Request'], 1);
  assert.equal(stats.newThisWeek.bookings, 2);
  assert.equal(stats.recentActivity.length, 4);
  assert.equal(stats.upcomingDeliveries.length, 1);
  assert.match(stats.upcomingDeliveries[0].route, /LAX Los Angeles -> JFK New York/);
});

test('public endpoints are rate limited per IP', async () => {
  const limited = request(createApp({ publicMax: 3 }));
  let last;
  for (let i = 0; i < 4; i++) last = await limited.post('/api/contact').send({ name: 'A', email: 'a@a.com', message: 'm' });
  assert.equal(last.status, 429);
  assert.ok(last.body.message);
});

// 1x1 JPEG
const TINY_JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

test('pet photo is stored, linked, and only served to the admin', async () => {
  const body = validBooking();
  body.pets[0].photo = TINY_JPEG;
  const res = await api.post('/api/bookings').send(body);
  assert.equal(res.status, 201);
  const list = await api.get(`/api/admin/bookings?search=${res.body.reference}`).set(auth());
  const url = list.body.items[0].pets[0].photoUrl;
  assert.match(url, /^\/admin\/photos\/[0-9a-f]{24}$/);
  assert.equal((await api.get(`/api${url}`)).status, 401);
  const img = await api.get(`/api${url}`).set(auth());
  assert.equal(img.status, 200);
  assert.equal(img.headers['content-type'], 'image/jpeg');

  const bad = validBooking();
  bad.pets[0].photo = 'data:image/jpeg;base64,AAAA';
  const r2 = await api.post('/api/bookings').send(bad);
  assert.equal(r2.status, 400);
  assert.ok(r2.body.errors['pets.0.photo']);
});

test('CSV export works for all three record types and is admin-only', async () => {
  const body = validBooking({ specialInstructions: '=HYPERLINK("http://x")' });
  await api.post('/api/bookings').send(body);
  assert.equal((await api.get('/api/admin/bookings/export.csv')).status, 401);
  for (const p of ['bookings', 'breeders', 'nannies']) {
    const r = await api.get(`/api/admin/${p}/export.csv`).set(auth());
    assert.equal(r.status, 200);
    assert.match(r.headers['content-type'], /text\/csv/);
    assert.match(r.headers['content-disposition'], /attachment; filename=/);
  }
  const csv = (await api.get('/api/admin/bookings/export.csv?status=New%20Request').set(auth())).text;
  assert.match(csv, /^\ufeffReference,Submitted,Status/);
  assert.ok(csv.includes(`"'=HYPERLINK(""http://x"")"`) || csv.includes("'=HYPERLINK"));
});

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
// Never send real email from tests, even if server/.env has SMTP settings.
process.env.SMTP_HOST = '';
process.env.ADMIN_NOTIFY_EMAIL = '';
const { env } = await import('../src/config/env.js');
env.jwtSecret = 'test-secret';
const { createApp } = await import('../src/app.js');
const { default: Admin } = await import('../src/modules/auth/admin.model.js');
const { default: Booking } = await import('../src/modules/bookings/booking.model.js');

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

// ---- Dec 27 addendum ----

test('weight policy: over 30 lbs needs serviceAnimal, flag is stored, confirmationEmail reported', async () => {
  const heavy = validBooking();
  heavy.pets[0].weightLbs = 45;
  const r1 = await api.post('/api/bookings').send(heavy);
  assert.equal(r1.status, 400);
  assert.equal(r1.body.errors['pets.0.serviceAnimal'], 'Pets over 30 lbs can be considered only if they qualify as a service animal');

  heavy.pets[0].serviceAnimal = false;
  assert.equal((await api.post('/api/bookings').send(heavy)).status, 400);
  heavy.pets[0].serviceAnimal = 'yes';
  assert.equal((await api.post('/api/bookings').send(heavy)).status, 400);

  heavy.pets[0].serviceAnimal = true;
  const keepHost = env.smtp.host; const keepTo = env.notifyEmail;
  env.smtp.host = ''; env.notifyEmail = '';
  let ok;
  try { ok = await api.post('/api/bookings').send(heavy); } finally { env.smtp.host = keepHost; env.notifyEmail = keepTo; }
  assert.equal(ok.status, 201);
  assert.equal(ok.body.confirmationEmail, false); // SMTP not configured
  const b = (await api.get(`/api/admin/bookings?search=${ok.body.reference}`).set(auth())).body.items[0];
  assert.equal(b.pets[0].serviceAnimal, true);

  const light = await api.post('/api/bookings').send(validBooking());
  assert.equal(light.status, 201);
  const lb = (await api.get(`/api/admin/bookings?search=${light.body.reference}`).set(auth())).body.items[0];
  assert.equal(lb.pets[0].serviceAnimal, false);
  const exact = validBooking(); exact.pets[0].weightLbs = 30;
  assert.equal((await api.post('/api/bookings').send(exact)).status, 201);

  const csv = (await api.get('/api/admin/bookings/export.csv').set(auth())).text;
  assert.match(csv, /Service animal/);
  assert.match(csv, /Luna: Yes/);

  const saved = env.smtp.host; const savedTo = env.notifyEmail;
  env.smtp.host = 'localhost'; env.notifyEmail = 'x@example.com';
  try {
    const { isEmailConfigured } = await import('../src/shared/email.js');
    assert.equal(isEmailConfigured(), true);
  } finally { env.smtp.host = saved; env.notifyEmail = savedTo; }
});

test('content, FAQ and review endpoints require admin auth', async () => {
  const calls = [
    ['get', '/api/admin/content/contact'], ['put', '/api/admin/content/contact'],
    ['get', '/api/admin/faqs'], ['post', '/api/admin/faqs'], ['post', '/api/admin/faqs/reorder'],
    ['patch', '/api/admin/faqs/507f1f77bcf86cd799439011'], ['delete', '/api/admin/faqs/507f1f77bcf86cd799439011'],
    ['get', '/api/admin/reviews'], ['post', '/api/admin/reviews'], ['get', '/api/admin/reviews/507f1f77bcf86cd799439011/photo'],
    ['patch', '/api/admin/reviews/507f1f77bcf86cd799439011'], ['delete', '/api/admin/reviews/507f1f77bcf86cd799439011'],
    ['post', '/api/admin/change-password'],
  ];
  for (const [m, p] of calls) assert.equal((await api[m](p).send({})).status, 401, `${m} ${p}`);
});

test('public content is null until saved; admin GET returns defaults; PUT validates and saves', async () => {
  const pub = await api.get('/api/content');
  assert.equal(pub.status, 200);
  assert.deepEqual(pub.body, { contact: null, privacy: null, terms: null, faqs: null, reviews: [] });

  const c = await api.get('/api/admin/content/contact').set(auth());
  assert.deepEqual(c.body, { email: 'petsontherunway@yahoo.com', phone: '', address: '', hours: '' });
  const p = await api.get('/api/admin/content/privacy').set(auth());
  assert.equal(p.body.title, 'Privacy Policy');
  assert.match(p.body.body, /^## Information we collect\n\n/);
  assert.ok(!/petontherunway/.test(p.body.body));
  const t = await api.get('/api/admin/content/terms').set(auth());
  assert.match(t.body.body, /\$250 nonrefundable/);
  assert.equal((await api.get('/api/admin/content/nope').set(auth())).status, 404);

  const bad = await api.put('/api/admin/content/contact').set(auth()).send({ email: 'nope', phone: 'x'.repeat(301) });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.email && bad.body.errors.phone);
  const badP = await api.put('/api/admin/content/privacy').set(auth()).send({ title: 'x'.repeat(151), body: '' });
  assert.equal(badP.status, 400);
  assert.ok(badP.body.errors.title && badP.body.errors.body);

  const put = await api.put('/api/admin/content/contact').set(auth()).send({ email: 'Hello@Example.com', phone: '555 111 2222', evil: 1 });
  assert.equal(put.status, 200);
  assert.deepEqual(put.body, { email: 'hello@example.com', phone: '555 111 2222', address: '', hours: '' });
  const pt = await api.put('/api/admin/content/terms').set(auth()).send({ title: 'My Terms', body: '## A\n\ntext\n\n- one' });
  assert.equal(pt.body.title, 'My Terms');
  assert.ok(pt.body.updatedAt);

  const pub2 = (await api.get('/api/content')).body;
  assert.equal(pub2.contact.email, 'hello@example.com');
  assert.equal(pub2.terms.body, '## A\n\ntext\n\n- one');
  assert.equal(pub2.privacy, null);
});

test('FAQs: seeded once from defaults, CRUD, reorder, published filter, no re-seed after delete all', async () => {
  const first = (await api.get('/api/admin/faqs').set(auth())).body.items;
  assert.equal(first.length, 21); // 22 on the website minus the hidden Pet Passport item
  assert.ok(!first.some((f) => /Passport/.test(f.question)));
  assert.ok(first.some((f) => f.answer.includes('petsontherunway@yahoo.com')));
  assert.deepEqual(first.map((f) => f.order), first.map((_, i) => i));
  assert.equal((await api.get('/api/admin/faqs').set(auth())).body.items.length, 21);
  const pub = (await api.get('/api/content')).body;
  assert.equal(pub.faqs.length, 21);
  assert.deepEqual(Object.keys(pub.faqs[0]).sort(), ['answer', 'id', 'question']);

  const bad = await api.post('/api/admin/faqs').set(auth()).send({ question: '', answer: 'x'.repeat(3001) });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.question && bad.body.errors.answer);

  const made = await api.post('/api/admin/faqs').set(auth()).send({ question: 'New Q?', answer: 'New A', published: false });
  assert.equal(made.status, 201);
  assert.equal(made.body.order, 21);
  assert.equal((await api.get('/api/content')).body.faqs.length, 21); // unpublished hidden

  const up = await api.patch(`/api/admin/faqs/${made.body.id}`).set(auth()).send({ published: true, answer: 'Changed' });
  assert.equal(up.body.answer, 'Changed');
  assert.equal(up.body.question, 'New Q?');
  assert.equal((await api.get('/api/content')).body.faqs.length, 22);
  assert.equal((await api.patch(`/api/admin/faqs/${made.body.id}`).set(auth()).send({ question: '' })).status, 400);
  assert.equal((await api.patch('/api/admin/faqs/not-an-id').set(auth()).send({})).status, 404);

  const ids = (await api.get('/api/admin/faqs').set(auth())).body.items.map((f) => f.id).reverse();
  const re = await api.post('/api/admin/faqs/reorder').set(auth()).send({ ids });
  assert.equal(re.status, 200);
  assert.equal(re.body.items[0].id, ids[0]);
  assert.equal((await api.post('/api/admin/faqs/reorder').set(auth()).send({ ids: ['x'] })).status, 400);
  assert.equal((await api.get('/api/content')).body.faqs[0].id, ids[0]);

  for (const id of ids) assert.equal((await api.delete(`/api/admin/faqs/${id}`).set(auth())).status, 200);
  assert.equal((await api.delete(`/api/admin/faqs/${ids[0]}`).set(auth())).status, 404);
  assert.equal((await api.get('/api/admin/faqs').set(auth())).body.items.length, 0); // not re-seeded
  assert.deepEqual((await api.get('/api/content')).body.faqs, []);
});

test('reviews: CRUD, photo validation, published filtering, public photo headers', async () => {
  const bad = await api.post('/api/admin/reviews').set(auth()).send({ firstName: '', text: 'x'.repeat(1501), petName: 'p'.repeat(61) });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.firstName && bad.body.errors.text && bad.body.errors.petName);

  const badPhoto = await api.post('/api/admin/reviews').set(auth()).send({ firstName: 'Amy', text: 'Great', photo: 'data:image/jpeg;base64,AAAA' });
  assert.equal(badPhoto.status, 400);
  assert.ok(badPhoto.body.errors.photo);
  const svg = await api.post('/api/admin/reviews').set(auth()).send({ firstName: 'Amy', text: 'Great', photo: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' });
  assert.equal(svg.status, 400);
  const big = 'data:image/jpeg;base64,' + Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.alloc(700 * 1024)]).toString('base64');
  assert.equal((await api.post('/api/admin/reviews').set(auth()).send({ firstName: 'Amy', text: 'Great', photo: big })).status, 400);

  const r1 = await api.post('/api/admin/reviews').set(auth()).send({ firstName: 'Amy', petName: 'Rex', text: 'Wonderful <b>trip</b>', photo: TINY_JPEG });
  assert.equal(r1.status, 201);
  assert.equal(r1.body.published, true);
  assert.equal(r1.body.photoUrl, `/reviews/${r1.body.id}/photo`);
  assert.equal(r1.body.photo, undefined);
  const r2 = await api.post('/api/admin/reviews').set(auth()).send({ firstName: 'Bob', text: 'Nice', published: false });
  assert.equal(r2.body.photoUrl, null);

  const adminList = (await api.get('/api/admin/reviews').set(auth())).body.items;
  assert.equal(adminList.length, 2);
  const pub = (await api.get('/api/content')).body.reviews;
  assert.equal(pub.length, 1);
  assert.deepEqual(pub[0], { id: r1.body.id, firstName: 'Amy', petName: 'Rex', text: 'Wonderful <b>trip</b>', photoUrl: `/reviews/${r1.body.id}/photo` });

  const img = await api.get(`/api/reviews/${r1.body.id}/photo`);
  assert.equal(img.status, 200);
  assert.equal(img.headers['content-type'], 'image/jpeg');
  assert.equal(img.headers['x-content-type-options'], 'nosniff');
  assert.match(img.headers['cache-control'], /public, max-age=\d+/);
  assert.equal((await api.get(`/api/reviews/${r2.body.id}/photo`)).status, 404);
  assert.equal((await api.get('/api/reviews/not-an-id/photo')).status, 404);

  // unpublish hides the public photo, admin can still load it
  await api.patch(`/api/admin/reviews/${r1.body.id}`).set(auth()).send({ published: false });
  assert.equal((await api.get(`/api/reviews/${r1.body.id}/photo`)).status, 404);
  assert.equal((await api.get(`/api/admin/reviews/${r1.body.id}/photo`).set(auth())).status, 200);
  assert.equal((await api.get('/api/content')).body.reviews.length, 0);

  // omitted photo keeps it; null removes it
  const keep = await api.patch(`/api/admin/reviews/${r1.body.id}`).set(auth()).send({ text: 'Edited', published: true });
  assert.equal(keep.body.text, 'Edited');
  assert.equal(keep.body.photoUrl, `/reviews/${r1.body.id}/photo`);
  assert.equal((await api.patch(`/api/admin/reviews/${r1.body.id}`).set(auth()).send({ photo: 'junk' })).status, 400);
  const rm = await api.patch(`/api/admin/reviews/${r1.body.id}`).set(auth()).send({ photo: null });
  assert.equal(rm.body.photoUrl, null);
  assert.equal((await api.get(`/api/reviews/${r1.body.id}/photo`)).status, 404);
  const swap = await api.patch(`/api/admin/reviews/${r1.body.id}`).set(auth()).send({ photo: TINY_JPEG });
  assert.ok(swap.body.photoUrl);

  assert.equal((await api.delete(`/api/admin/reviews/${r2.body.id}`).set(auth())).status, 200);
  assert.equal((await api.delete(`/api/admin/reviews/${r2.body.id}`).set(auth())).status, 404);
  assert.equal((await api.get('/api/admin/reviews').set(auth())).body.items.length, 1);
});

test('change-password validates, checks the current password, and rate limits failures', async () => {
  const bad = await api.post('/api/admin/change-password').set(auth()).send({ currentPassword: 'wrong-one', newPassword: 'AnotherPass123' });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.currentPassword);
  const short = await api.post('/api/admin/change-password').set(auth()).send({ currentPassword: 'Passw0rd!!', newPassword: 'short' });
  assert.equal(short.status, 400);
  assert.ok(short.body.errors.newPassword);
  const same = await api.post('/api/admin/change-password').set(auth()).send({ currentPassword: 'Passw0rd!!', newPassword: 'Passw0rd!!' });
  assert.equal(same.status, 400);
  assert.ok(same.body.errors.newPassword);

  const ok = await api.post('/api/admin/change-password').set(auth()).send({ currentPassword: 'Passw0rd!!', newPassword: 'BrandNewPass99' });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.message);
  const stored = await Admin.findOne({ email: 'admin@test.com' });
  assert.ok(await bcrypt.compare('BrandNewPass99', stored.passwordHash));
  assert.equal((await api.post('/api/admin/login').send({ email: 'admin@test.com', password: 'Passw0rd!!' })).status, 401);
  assert.equal((await api.post('/api/admin/login').send({ email: 'admin@test.com', password: 'BrandNewPass99' })).status, 200);

  const limited = request(createApp({ publicMax: 10, loginMax: 3 }));
  let last;
  for (let i = 0; i < 4; i++) last = await limited.post('/api/admin/change-password').set(auth()).send({ currentPassword: 'nope', newPassword: 'AnotherPass123' });
  assert.equal(last.status, 429);
});

test('optional pet details (sex, color, microchip) are saved, validated and exported', async () => {
  const body = validBooking();
  Object.assign(body.pets[0], { sex: 'Female', color: 'Golden', microchipNumber: '985 112 004 551 233' });
  const res = await api.post('/api/bookings').send(body);
  assert.equal(res.status, 201);
  const list = await api.get(`/api/admin/bookings?search=${res.body.reference}`).set(auth());
  const pet = list.body.items[0].pets[0];
  assert.equal(pet.sex, 'Female');
  assert.equal(pet.color, 'Golden');
  assert.equal(pet.microchipNumber, '985 112 004 551 233');

  const plain = await api.post('/api/bookings').send(validBooking());
  assert.equal(plain.status, 201); // all three stay optional

  const bad = validBooking();
  Object.assign(bad.pets[0], { sex: 'Robot', microchipNumber: '<script>' });
  const r2 = await api.post('/api/bookings').send(bad);
  assert.equal(r2.status, 400);
  assert.ok(r2.body.errors['pets.0.sex'] && r2.body.errors['pets.0.microchipNumber']);

  const csv = (await api.get('/api/admin/bookings/export.csv').set(auth())).text;
  assert.match(csv, /Microchip/);
  assert.ok(csv.includes('985 112 004 551 233'));
});

test('passports: need the deposit, one number/token/PDF per pet, public verify shows limited data', async () => {
  const body = validBooking();
  body.pets.push({ name: 'Milo', dateOfBirth: '2021-01-01', animalType: 'Cat', weightLbs: 9, sex: 'Male', color: 'Grey' });
  const created = await api.post('/api/bookings').send(body);
  assert.equal(created.status, 201);
  const list = await api.get(`/api/admin/bookings?search=${created.body.reference}`).set(auth());
  const id = list.body.items[0].id;

  const early = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ flightNannyName: 'Maria Lopez', sendEmail: false });
  assert.equal(early.status, 400); // deposit not received yet
  await api.patch(`/api/admin/bookings/${id}`).set(auth()).send({ depositReceived: true });

  const noName = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ sendEmail: false });
  assert.equal(noName.status, 400);
  assert.ok(noName.body.errors.flightNannyName);
  assert.equal((await api.post(`/api/admin/bookings/${id}/passports`).send({ flightNannyName: 'x' })).status, 401);

  const issued = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ flightNannyName: 'Maria Lopez', sendEmail: false });
  assert.equal(issued.status, 200);
  assert.equal(issued.body.passportEmail, 'skipped');
  assert.equal(issued.body.flightNannyName, 'Maria Lopez');
  assert.deepEqual(issued.body.passports.map((p) => p.number), [`${created.body.reference}-1`, `${created.body.reference}-2`]);
  assert.notEqual(issued.body.passports[0].token, issued.body.passports[1].token);

  const pdf = await api.get(`/api/admin/bookings/${id}/passports/2/pdf`).set(auth()).buffer().parse((res, cb) => { const c = []; res.on('data', (d) => c.push(d)); res.on('end', () => cb(null, Buffer.concat(c))); });
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers['content-type'], 'application/pdf');
  assert.equal(pdf.body.subarray(0, 4).toString(), '%PDF');
  assert.equal((await api.get(`/api/admin/bookings/${id}/passports/3/pdf`).set(auth())).status, 404);
  assert.equal((await api.get(`/api/admin/bookings/${id}/passports/1/pdf`)).status, 401);

  const t = issued.body.passports[0].token;
  const v = await api.get(`/api/passports/${t}`);
  assert.equal(v.status, 200);
  assert.equal(v.body.valid, true);
  assert.equal(v.body.bookingStatus, 'Confirmed');
  assert.equal(v.body.petName, 'Luna');
  assert.equal(v.body.passportNumber, `${created.body.reference}-1`);
  const raw = JSON.stringify(v.body);
  assert.ok(!raw.includes('Jane') && !raw.includes('example.com') && !raw.includes('555'));
  assert.equal((await api.get('/api/passports/does-not-exist-123')).status, 404);

  const again = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ flightNannyName: 'Sam Lee', sendEmail: false });
  assert.equal(again.body.passports[0].token, t); // regenerate keeps the QR link valid
  assert.equal(again.body.flightNannyName, 'Sam Lee');

  const bad = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ flightNannyName: 'Sam Lee', sendEmail: false, petNumber: 9 });
  assert.equal(bad.status, 400);
  const one = await api.post(`/api/admin/bookings/${id}/passports`).set(auth()).send({ flightNannyName: 'Sam Lee', sendEmail: true, petNumber: 2 });
  assert.equal(one.status, 200);
  assert.equal(one.body.passportEmail, 'not-sent'); // no SMTP in tests
  assert.equal(one.body.passportEmail === 'not-sent' && (await Booking.findById(id)).passportEmail.status, 'failed');

  await api.patch(`/api/admin/bookings/${id}`).set(auth()).send({ status: 'Cancelled' });
  const cancelled = (await api.get(`/api/passports/${t}`)).body;
  assert.equal(cancelled.valid, false);
  assert.equal(cancelled.bookingStatus, 'Cancelled');
});

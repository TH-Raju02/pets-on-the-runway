import Booking from '../models/Booking.js';
import Breeder from '../models/Breeder.js';
import Nanny from '../models/Nanny.js';
import ContactMessage from '../models/ContactMessage.js';
import Photo from '../models/Photo.js';
import { Validator } from '../utils/validate.js';
import { createWithReference, randomReference } from '../utils/reference.js';
import { TRANSPORT_METHODS, FLIGHT_OPTIONS, ANIMAL_TYPES } from '../config/constants.js';
import * as mail from '../services/emailService.js';

const MAX_PHOTO_BYTES = 600 * 1024; // the website shrinks photos to ~150 KB before sending
function parsePhoto(v, raw, path) {
  if (raw === undefined || raw === null || raw === '') return null;
  const m = typeof raw === 'string' && /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(raw);
  if (!m) { v.fail(path, 'Photo must be a JPEG, PNG or WebP image'); return null; }
  const data = Buffer.from(m[2], 'base64');
  if (!data.length || data.length > MAX_PHOTO_BYTES) { v.fail(path, 'Photo is too large (max 600 KB after resizing)'); return null; }
  // Check the real file signature, not just the declared type.
  const sig = data.subarray(0, 12);
  const ok = (m[1] === 'image/jpeg' && sig[0] === 0xff && sig[1] === 0xd8)
    || (m[1] === 'image/png' && sig.subarray(1, 4).toString() === 'PNG')
    || (m[1] === 'image/webp' && sig.subarray(0, 4).toString() === 'RIFF' && sig.subarray(8, 12).toString() === 'WEBP');
  if (!ok) { v.fail(path, 'Photo file is not a valid image'); return null; }
  return { contentType: m[1], data };
}

export const fakeReference = (prefix) => () => ({ message: prefix === 'POR' ? 'Booking request received' : 'Application received', reference: randomReference(prefix) });
export const fakeContact = () => ({ message: 'Message received' });

export async function createBooking(req, res) {
  const v = new Validator(req.body);
  const b = v.body;

  const customerIn = b.customer && typeof b.customer === 'object' ? b.customer : {};
  if (!b.customer || typeof b.customer !== 'object') v.fail('customer', 'Customer details are required');
  const customer = {
    fullName: v.str(customerIn, 'fullName', { path: 'customer.fullName', label: 'Full name', max: 120 }),
    email: v.email(customerIn, 'email', { path: 'customer.email' }),
    phone: v.phone(customerIn, 'phone', { path: 'customer.phone' }),
  };

  let pets = [];
  if (!Array.isArray(b.pets) || b.pets.length < 1 || b.pets.length > 10) {
    v.fail('pets', 'Add between 1 and 10 pets');
  } else {
    pets = b.pets.map((p, i) => {
      const o = p && typeof p === 'object' ? p : {};
      const k = (f) => `pets.${i}.${f}`;
      return {
        name: v.str(o, 'name', { path: k('name'), label: 'Pet name', max: 80 }),
        dateOfBirth: v.date(o, 'dateOfBirth', { path: k('dateOfBirth'), label: 'Date of birth' }),
        animalType: v.oneOf(o, 'animalType', ANIMAL_TYPES, { path: k('animalType'), label: 'Animal type' }),
        breed: v.str(o, 'breed', { path: k('breed'), label: 'Breed', required: false, max: 120 }),
        weightLbs: v.number(o, 'weightLbs', { path: k('weightLbs'), label: 'Weight', min: 0.1, max: 300 }),
        photoUrl: null,
        _photo: parsePhoto(v, o.photo, k('photo')),
      };
    });
  }

  let carrier = { length: null, width: null, height: null, unit: 'in' };
  if (b.carrier && typeof b.carrier === 'object') {
    const c = b.carrier;
    const present = ['length', 'width', 'height'].some((f) => c[f] !== undefined && c[f] !== null && c[f] !== '');
    if (present) {
      for (const f of ['length', 'width', 'height']) {
        carrier[f] = v.number(c, f, { path: `carrier.${f}`, label: `Carrier ${f}`, min: 0.01, max: 1000 });
      }
    }
    if (c.unit !== undefined && c.unit !== null && c.unit !== '') {
      if (!['in', 'cm'].includes(c.unit)) v.fail('carrier.unit', 'Carrier unit must be "in" or "cm"');
      else carrier.unit = c.unit;
    }
  }

  const place = (key, label) => {
    const o = b[key] && typeof b[key] === 'object' ? b[key] : {};
    if (!b[key] || typeof b[key] !== 'object') v.fail(key, `${label} details are required`);
    return {
      airport: v.str(o, 'airport', { path: `${key}.airport`, label: `${label} airport`, max: 150 }),
      city: v.str(o, 'city', { path: `${key}.city`, label: `${label} city`, max: 100 }),
    };
  };
  const pickup = place('pickup', 'Pickup');
  const dropoff = place('dropoff', 'Drop-off');

  const preferredTravelDate = v.date(b, 'preferredTravelDate', { label: 'Preferred travel date', notPast: true });
  const dateFlexible = v.bool(b, 'dateFlexible', { label: 'Date flexibility' }) ?? false;
  const transportMethod = v.oneOf(b, 'transportMethod', TRANSPORT_METHODS, { label: 'Transport method' });
  let flightOption;
  if (transportMethod === 'Air') flightOption = v.oneOf(b, 'flightOption', FLIGHT_OPTIONS, { label: 'Flight option' });
  const specialInstructions = v.str(b, 'specialInstructions', { label: 'Special instructions', required: false, max: 2000 });

  const ackIn = b.acknowledgements && typeof b.acknowledgements === 'object' ? b.acknowledgements : {};
  const standby = ackIn.standbyDisclaimer === true;
  const payment = ackIn.paymentTerms === true;
  if (transportMethod !== 'Ground' && !standby) v.fail('acknowledgements.standbyDisclaimer', 'You must accept the standby disclaimer');
  if (!payment) v.fail('acknowledgements.paymentTerms', 'You must accept the payment terms');

  v.done();

  const photos = pets.map((p) => p._photo);
  pets.forEach((p) => delete p._photo);

  const now = new Date();
  const booking = await createWithReference(Booking, 'POR', {
    customer, pets, carrier, pickup, dropoff, preferredTravelDate, dateFlexible, transportMethod, flightOption,
    specialInstructions,
    acknowledgements: { standbyDisclaimer: standby, paymentTerms: payment, acceptedAt: now },
    status: 'New Request',
    statusHistory: [{ status: 'New Request', changedAt: now, changedBy: null }],
  });
  // Save photos (if any) and link them to each pet.
  const saved = await Promise.all(photos.map((ph, i) => (ph
    ? Photo.create({ bookingReference: booking.reference, petIndex: i, ...ph }) : null)));
  if (saved.some(Boolean)) {
    saved.forEach((ph, i) => { if (ph) booking.pets[i].photoUrl = `/admin/photos/${ph._id}`; });
    await booking.save();
  }
  mail.notifyNewBooking(booking);
  mail.sendBookingConfirmation(booking);
  res.status(201).json({ message: 'Booking request received', reference: booking.reference });
}

export async function createBreeder(req, res) {
  const v = new Validator(req.body);
  const b = v.body;
  const data = {
    businessName: v.str(b, 'businessName', { label: 'Business name', max: 150 }),
    contactName: v.str(b, 'contactName', { label: 'Contact name', max: 120 }),
    email: v.email(b, 'email'),
    phone: v.phone(b, 'phone'),
    websiteOrSocial: v.str(b, 'websiteOrSocial', { label: 'Website or social link', required: false, max: 300 }),
    averageTransportVolume: v.str(b, 'averageTransportVolume', { label: 'Average transport volume', max: 200 }),
    pickupLocations: v.str(b, 'pickupLocations', { label: 'Pickup locations', max: 1000 }),
    transportFrequency: v.str(b, 'transportFrequency', { label: 'Transport frequency', max: 200 }),
    notes: v.str(b, 'notes', { label: 'Notes', required: false, max: 2000 }),
  };
  if (!Array.isArray(b.animalTypes) || b.animalTypes.length < 1 || !b.animalTypes.every((t) => ANIMAL_TYPES.includes(t))) {
    v.fail('animalTypes', `Select at least one animal type (${ANIMAL_TYPES.join(', ')})`);
  } else data.animalTypes = [...new Set(b.animalTypes)];
  v.done();
  const doc = await createWithReference(Breeder, 'BRD', data);
  mail.notifyNewBreeder(doc);
  res.status(201).json({ message: 'Application received', reference: doc.reference });
}

export async function createNanny(req, res) {
  const v = new Validator(req.body);
  const b = v.body;
  const data = {
    fullName: v.str(b, 'fullName', { label: 'Full name', max: 120 }),
    email: v.email(b, 'email'),
    phone: v.phone(b, 'phone'),
    homeAirport: v.str(b, 'homeAirport', { label: 'Home airport', max: 150 }),
    travelAvailability: v.str(b, 'travelAvailability', { label: 'Travel availability', max: 1000 }),
    airlineTravelExperience: v.str(b, 'airlineTravelExperience', { label: 'Airline travel experience', max: 2000 }),
    petHandlingExperience: v.str(b, 'petHandlingExperience', { label: 'Pet handling experience', max: 2000 }),
    qualificationsOrReferences: v.str(b, 'qualificationsOrReferences', { label: 'Qualifications or references', max: 2000 }),
    notes: v.str(b, 'notes', { label: 'Notes', required: false, max: 2000 }),
  };
  v.done();
  const doc = await createWithReference(Nanny, 'NAN', data);
  mail.notifyNewNanny(doc);
  res.status(201).json({ message: 'Application received', reference: doc.reference });
}

export async function createContact(req, res) {
  const v = new Validator(req.body);
  const b = v.body;
  const data = {
    name: v.str(b, 'name', { label: 'Name', max: 120 }),
    email: v.email(b, 'email'),
    message: v.str(b, 'message', { label: 'Message', max: 5000 }),
  };
  v.done();
  const doc = await ContactMessage.create(data);
  mail.notifyNewContact(doc);
  res.status(201).json({ message: 'Message received' });
}

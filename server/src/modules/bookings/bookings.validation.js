import { Validator } from '../../shared/utils/validate.js';
import { parsePhoto } from '../../shared/utils/image.js';
import { TRANSPORT_METHODS, FLIGHT_OPTIONS, ANIMAL_TYPES } from '../../config/constants.js';

export const MAX_PET_LBS_WITHOUT_SERVICE = 30;

// Validates a public booking request. Throws a 400 with dotted field keys (pets.0.name ...) on any problem.
export function parseBooking(body) {
  const v = new Validator(body);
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
      const weightLbs = v.number(o, 'weightLbs', { path: k('weightLbs'), label: 'Weight', min: 0.1, max: 300 });
      const serviceAnimal = v.bool(o, 'serviceAnimal', { path: k('serviceAnimal'), label: 'Service animal' }) === true;
      if (weightLbs > MAX_PET_LBS_WITHOUT_SERVICE && !serviceAnimal) {
        v.fail(k('serviceAnimal'), 'Pets over 30 lbs can be considered only if they qualify as a service animal');
      }
      return {
        name: v.str(o, 'name', { path: k('name'), label: 'Pet name', max: 80 }),
        dateOfBirth: v.date(o, 'dateOfBirth', { path: k('dateOfBirth'), label: 'Date of birth' }),
        animalType: v.oneOf(o, 'animalType', ANIMAL_TYPES, { path: k('animalType'), label: 'Animal type' }),
        breed: v.str(o, 'breed', { path: k('breed'), label: 'Breed', required: false, max: 120 }),
        weightLbs,
        serviceAnimal,
        sex: v.oneOf(o, 'sex', ['Male', 'Female', 'Unknown'], { path: k('sex'), label: 'Sex', required: false }) || '',
        color: v.str(o, 'color', { path: k('color'), label: 'Color', required: false, max: 60 }),
        microchipNumber: (() => {
          const m = v.str(o, 'microchipNumber', { path: k('microchipNumber'), label: 'Microchip number', required: false, max: 40 });
          if (m && !/^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(m)) v.fail(k('microchipNumber'), 'Microchip number can only contain letters, numbers, spaces and dashes');
          return m;
        })(),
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
  return { customer, pets, carrier, pickup, dropoff, preferredTravelDate, dateFlexible, transportMethod, flightOption, specialInstructions, standby, payment };
}

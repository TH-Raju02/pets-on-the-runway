import Breeder from './breeder.model.js';
import Nanny from './nanny.model.js';
import { Validator } from '../../shared/utils/validate.js';
import { createWithReference } from '../../shared/utils/reference.js';
import { ANIMAL_TYPES } from '../../config/constants.js';
import * as mail from '../../shared/email.js';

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

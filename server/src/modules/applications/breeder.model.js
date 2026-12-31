import mongoose from 'mongoose';
import { APPLICATION_STATUSES, ANIMAL_TYPES } from '../../config/constants.js';
import { toJSONOptions } from '../../shared/db/transform.js';

const schema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  businessName: { type: String, required: true },
  contactName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  websiteOrSocial: { type: String, default: '' },
  animalTypes: [{ type: String, enum: ANIMAL_TYPES }],
  averageTransportVolume: { type: String, required: true },
  pickupLocations: { type: String, required: true },
  transportFrequency: { type: String, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'New' },
  adminNotes: { type: String, default: '' },
}, { timestamps: true, toJSON: toJSONOptions });
schema.index({ createdAt: -1 });

export default mongoose.model('Breeder', schema);

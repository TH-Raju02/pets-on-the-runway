import mongoose from 'mongoose';
import { APPLICATION_STATUSES } from '../../config/constants.js';
import { toJSONOptions } from '../../shared/db/transform.js';

const schema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  homeAirport: { type: String, required: true },
  travelAvailability: { type: String, required: true },
  airlineTravelExperience: { type: String, required: true },
  petHandlingExperience: { type: String, required: true },
  qualificationsOrReferences: { type: String, required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'New' },
  adminNotes: { type: String, default: '' },
}, { timestamps: true, toJSON: toJSONOptions });
schema.index({ createdAt: -1 });

export default mongoose.model('Nanny', schema);

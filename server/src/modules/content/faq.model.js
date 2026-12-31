import mongoose from 'mongoose';
import { toJSONOptions } from '../../shared/db/transform.js';

const schema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  published: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, { timestamps: true, toJSON: toJSONOptions });

schema.index({ order: 1 });

export default mongoose.model('Faq', schema);

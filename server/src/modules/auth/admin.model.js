import mongoose from 'mongoose';
import { toJSONOptions } from '../../shared/db/transform.js';

const schema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, default: 'Admin' },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' },
}, { timestamps: true, toJSON: toJSONOptions });

export default mongoose.model('Admin', schema);

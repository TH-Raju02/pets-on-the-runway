import mongoose from 'mongoose';
import { toJSONOptions } from '../../shared/db/transform.js';

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
}, { timestamps: true, toJSON: toJSONOptions });

export default mongoose.model('ContactMessage', schema, 'contactmessages');

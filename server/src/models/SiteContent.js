import mongoose from 'mongoose';

// One document per key: contact | privacy | terms. Plain text only.
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, enum: ['contact', 'privacy', 'terms'] },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  hours: { type: String, default: '' },
  title: { type: String, default: '' },
  body: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('SiteContent', schema);

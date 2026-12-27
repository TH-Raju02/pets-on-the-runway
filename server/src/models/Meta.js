import mongoose from 'mongoose';

// Small key/flag store, for example "faqsSeeded" so deleting all FAQs never re-seeds.
const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Boolean, default: true },
});

export default mongoose.model('Meta', schema);

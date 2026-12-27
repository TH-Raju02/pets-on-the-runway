import mongoose from 'mongoose';

// Review photos live in MongoDB (like pet photos) so they survive an ephemeral disk.
const schema = new mongoose.Schema({
  firstName: { type: String, required: true },
  petName: { type: String, default: '' },
  text: { type: String, required: true },
  published: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  hasPhoto: { type: Boolean, default: false },
  photo: {
    type: new mongoose.Schema({ contentType: String, data: Buffer }, { _id: false }),
    default: undefined,
    select: false,
  },
}, { timestamps: true });

schema.index({ order: 1 });

export default mongoose.model('Review', schema);

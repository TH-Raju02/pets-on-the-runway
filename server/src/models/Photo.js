import mongoose from 'mongoose';

// Pet photos live in MongoDB so they survive Render's ephemeral disk.
// Served only to the logged-in admin (GET /api/admin/photos/:id).
const schema = new mongoose.Schema({
  bookingReference: { type: String, required: true, index: true },
  petIndex: { type: Number, required: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
}, { timestamps: true });

export default mongoose.model('Photo', schema);

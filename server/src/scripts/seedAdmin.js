import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDb } from '../config/db.js';
import Admin from '../modules/auth/admin.model.js';

const email = env.seedAdminEmail?.trim().toLowerCase();
const password = env.seedAdminPassword;
if (!email || !password) {
  console.error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (in .env or the environment).');
  process.exit(1);
}
if (password.length < 8) {
  console.error('SEED_ADMIN_PASSWORD must be at least 8 characters.');
  process.exit(1);
}
await connectDb();
const passwordHash = await bcrypt.hash(password, 12);
const existing = await Admin.findOne({ email });
if (existing) {
  existing.passwordHash = passwordHash;
  await existing.save();
  console.log(`Updated admin password for ${email}`);
} else {
  await Admin.create({ email, passwordHash, name: 'Admin', role: 'admin' });
  console.log(`Created admin ${email}`);
}
await mongoose.disconnect();

import app from './app.js';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';

if (!env.jwtSecret || env.jwtSecret === 'change-me') {
  if (env.nodeEnv === 'production') {
    console.error('JWT_SECRET must be set to a strong value in production');
    process.exit(1);
  }
  console.warn('[warn] JWT_SECRET is missing or default; set a strong value before deploying');
  env.jwtSecret = env.jwtSecret || 'dev-only-insecure-secret';
}

try {
  await connectDb();
  console.log('MongoDB connected');
} catch (err) {
  console.error('MongoDB connection failed:', err.message);
  process.exit(1);
}
app.listen(env.port, () => console.log(`API running on port ${env.port}`));

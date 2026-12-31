import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { buildRouter } from './routes.js';
import { notFound, errorHandler } from './shared/middleware/errorHandler.js';

// CLIENT_URL and ADMIN_URL may each hold several comma-separated origins,
// for example "https://site.vercel.app,http://localhost:3000". Trailing slashes are ignored.
function parseOrigins(...values) {
  return values
    .filter(Boolean)
    .flatMap((v) => v.split(','))
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function createApp(opts = {}) {
  const app = express();
  app.set('trust proxy', 1); // behind Render/Vercel proxies; correct client IP for rate limits
  app.use(helmet());
  app.use(cors({ origin: parseOrigins(env.clientUrl, env.adminUrl) }));
  // Booking requests may carry small pet photos (resized by the website), so allow a larger body there only.
  app.use('/api/bookings', express.json({ limit: '8mb' }));
  app.use('/api/admin/reviews', express.json({ limit: '8mb' })); // review photos
  app.use(express.json({ limit: '100kb' }));
  if (env.nodeEnv !== 'test') app.use(morgan('dev'));
  app.use('/api', buildRouter(opts));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();

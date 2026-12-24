import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { buildRouter } from './routes/index.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp(opts = {}) {
  const app = express();
  app.set('trust proxy', 1); // behind Render/Vercel proxies; correct client IP for rate limits
  app.use(helmet());
  app.use(cors({ origin: [env.clientUrl, env.adminUrl].filter(Boolean) }));
  app.use(express.json({ limit: '100kb' }));
  if (env.nodeEnv !== 'test') app.use(morgan('dev'));
  app.use('/api', buildRouter(opts));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();

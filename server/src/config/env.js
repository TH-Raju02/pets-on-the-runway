import 'dotenv/config';

export const env = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pets-on-the-runway',
  jwtSecret: process.env.JWT_SECRET,
  clientUrl: process.env.CLIENT_URL,
  adminUrl: process.env.ADMIN_URL,
  // Public website address printed in the passport QR code (first CLIENT_URL entry if not set).
  siteUrl: (process.env.SITE_URL || (process.env.CLIENT_URL || '').split(',')[0] || 'https://pet-on-the-runway-web.netlify.app').trim().replace(/\/+$/, ''),
  passportUsdaLine: process.env.PASSPORT_USDA_LINE || '',
  notifyEmail: process.env.ADMIN_NOTIFY_EMAIL,
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM || 'no-reply@example.com',
  },
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL,
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD,
};

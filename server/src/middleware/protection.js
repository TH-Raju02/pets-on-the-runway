import rateLimit from 'express-rate-limit';

const tooMany = (message) => ({ message });

export function publicLimiter(max = 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: tooMany('Too many submissions, please try again later'),
  });
}

// 5 failed attempts per 15 minutes per IP + email.
export function loginLimiter(max = 5) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `${req.ip}|${String(req.body?.email || '').toLowerCase().slice(0, 254)}`,
    message: tooMany('Too many failed login attempts, please try again later'),
  });
}

// Failed password changes (400) per admin and IP, same budget as login.
export function passwordLimiter(max = 5) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `${req.ip}|${req.admin ? String(req.admin._id) : ''}`,
    message: tooMany('Too many attempts, please try again later'),
  });
}

// Honeypot: non-empty website_url -> fake success, nothing stored.
export const honeypot = (fake) => (req, res, next) => {
  const v = req.body?.website_url;
  if (v !== undefined && v !== null && String(v).trim() !== '') return res.status(201).json(fake());
  next();
};

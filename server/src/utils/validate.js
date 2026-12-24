import { HttpError } from './httpError.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Collects field errors; each helper returns the cleaned value (or undefined).
export class Validator {
  constructor(body) {
    this.body = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
    this.errors = {};
  }
  fail(key, msg) { if (!this.errors[key]) this.errors[key] = msg; }

  str(obj, key, { path = key, label = key, required = true, max = 200 } = {}) {
    const raw = obj?.[key];
    if (raw === undefined || raw === null || raw === '') {
      if (required) this.fail(path, `${label} is required`);
      return required ? undefined : '';
    }
    if (typeof raw !== 'string') { this.fail(path, `${label} must be text`); return undefined; }
    const v = raw.trim();
    if (!v) { if (required) this.fail(path, `${label} is required`); return ''; }
    if (v.length > max) { this.fail(path, `${label} must be at most ${max} characters`); return undefined; }
    return v;
  }
  email(obj, key, opts = {}) {
    const v = this.str(obj, key, { ...opts, label: opts.label || 'Email', max: 254 });
    if (v && !EMAIL_RE.test(v)) { this.fail(opts.path || key, 'Enter a valid email address'); return undefined; }
    return v ? v.toLowerCase() : v;
  }
  phone(obj, key, opts = {}) {
    const v = this.str(obj, key, { ...opts, label: opts.label || 'Phone', max: 40 });
    if (v) {
      if (!/^[0-9+()\-.\s]+$/.test(v) || v.replace(/\D/g, '').length < 7) {
        this.fail(opts.path || key, 'Enter a valid phone number (at least 7 digits)');
        return undefined;
      }
    }
    return v;
  }
  oneOf(obj, key, list, { path = key, label = key, required = true } = {}) {
    const v = obj?.[key];
    if (v === undefined || v === null || v === '') {
      if (required) this.fail(path, `${label} is required`);
      return undefined;
    }
    if (!list.includes(v)) { this.fail(path, `${label} must be one of: ${list.join(', ')}`); return undefined; }
    return v;
  }
  date(obj, key, { path = key, label = key, notPast = false } = {}) {
    const raw = obj?.[key];
    if (!raw) { this.fail(path, `${label} is required`); return undefined; }
    const m = typeof raw === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
    const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    if (!d || isNaN(d) || d.getUTCMonth() !== +m[2] - 1) { this.fail(path, `${label} must be a date (YYYY-MM-DD)`); return undefined; }
    if (notPast) {
      const now = new Date();
      const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
      if (d < today) { this.fail(path, `${label} must be today or later`); return undefined; }
    }
    return d;
  }
  bool(obj, key, { path = key, label = key, required = false } = {}) {
    const v = obj?.[key];
    if (v === undefined || v === null) { if (required) this.fail(path, `${label} is required`); return undefined; }
    if (typeof v !== 'boolean') { this.fail(path, `${label} must be true or false`); return undefined; }
    return v;
  }
  number(obj, key, { path = key, label = key, min, max, required = true } = {}) {
    const v = obj?.[key];
    if (v === undefined || v === null || v === '') { if (required) this.fail(path, `${label} is required`); return undefined; }
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isFinite(n) || (min !== undefined && n < min) || (max !== undefined && n > max)) {
      this.fail(path, `${label} must be a number between ${min} and ${max}`);
      return undefined;
    }
    return n;
  }
  done() {
    if (Object.keys(this.errors).length) throw new HttpError(400, 'Validation failed', this.errors);
  }
}

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

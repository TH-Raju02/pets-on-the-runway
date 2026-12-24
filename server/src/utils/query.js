import { escapeRegex } from './validate.js';

export function parsePaging(q, allowedSort, defaultSort = '-createdAt') {
  const page = Math.max(1, parseInt(q.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(q.limit, 10) || 20));
  let sortParam = typeof q.sort === 'string' ? q.sort : defaultSort;
  const desc = sortParam.startsWith('-');
  const field = sortParam.replace(/^[-+]/, '');
  const sort = allowedSort.includes(field) ? { [field]: desc ? -1 : 1 } : { createdAt: -1 };
  return { page, limit, sort };
}

export const searchRegex = (s) => (typeof s === 'string' && s.trim() ? new RegExp(escapeRegex(s.trim().slice(0, 100)), 'i') : null);

export function pagedResult(items, page, limit, total) {
  return { items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export function parseDay(s, endOfDay) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(s)) return null;
  const d = new Date(s.slice(0, 10) + (endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z'));
  return isNaN(d) ? null : d;
}

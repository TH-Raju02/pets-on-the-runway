import mongoose from 'mongoose';
import { HttpError } from './httpError.js';
import { toCsv, day } from './csv.js';
import { parsePaging, searchRegex, pagedResult } from './query.js';

// Helpers shared by the admin list/export endpoints of every module.

export const safeId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return id;
};

export async function paged(Model, filter, q, sortable) {
  const { page, limit, sort } = parsePaging(q, sortable);
  const [docs, total] = await Promise.all([
    Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Model.countDocuments(filter),
  ]);
  return pagedResult(docs.map((d) => d.toJSON()), page, limit, total);
}

export const orSearch = (q, fields) => {
  const re = searchRegex(q.search);
  return re ? { $or: fields.map((f) => ({ [f]: re })) } : {};
};

export function sendCsv(res, name, columns, rows) {
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="${name}-${day(new Date())}.csv"`);
  res.send(toCsv(columns, rows));
}

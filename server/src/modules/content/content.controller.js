import mongoose from 'mongoose';
import SiteContent from './siteContent.model.js';
import Faq from './faq.model.js';
import Review from './review.model.js';
import Meta from './meta.model.js';
import { DEFAULT_CONTACT, DEFAULT_PRIVACY, DEFAULT_TERMS, DEFAULT_FAQS } from './defaults.js';
import { HttpError } from '../../shared/utils/httpError.js';
import { Validator } from '../../shared/utils/validate.js';
import { parsePhoto, sendImage } from '../../shared/utils/image.js';

const KEYS = ['contact', 'privacy', 'terms'];
const DEFAULT_DOCS = { privacy: DEFAULT_PRIVACY, terms: DEFAULT_TERMS };

const safeId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Not found');
  return id;
};
const contentKey = (k) => {
  if (!KEYS.includes(k)) throw new HttpError(404, 'Not found');
  return k;
};

const contactOut = (d) => ({ email: d.email, phone: d.phone, address: d.address, hours: d.hours });
const pageOut = (d) => ({ title: d.title, body: d.body, updatedAt: d.updatedAt || null });
const savedOut = (key, d) => (key === 'contact' ? contactOut(d) : pageOut(d));

const reviewOut = (r) => ({
  id: String(r._id),
  firstName: r.firstName,
  petName: r.petName,
  text: r.text,
  published: r.published,
  order: r.order,
  photoUrl: r.hasPhoto ? `/reviews/${r._id}/photo` : null,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});
const faqOut = (f) => ({
  id: String(f._id), question: f.question, answer: f.answer, published: f.published, order: f.order,
  createdAt: f.createdAt, updatedAt: f.updatedAt,
});

// ---- public ----

export async function publicContent(_req, res) {
  const [docs, seeded, faqs, reviews] = await Promise.all([
    SiteContent.find().lean(),
    Meta.findOne({ key: 'faqsSeeded' }).lean(),
    Faq.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
    Review.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean(),
  ]);
  const by = Object.fromEntries(docs.map((d) => [d.key, d]));
  res.set('Cache-Control', 'public, max-age=60');
  res.json({
    contact: by.contact ? contactOut(by.contact) : null,
    privacy: by.privacy ? pageOut(by.privacy) : null,
    terms: by.terms ? pageOut(by.terms) : null,
    faqs: seeded ? faqs.map((f) => ({ id: String(f._id), question: f.question, answer: f.answer })) : null,
    reviews: reviews.map((r) => ({
      id: String(r._id), firstName: r.firstName, petName: r.petName, text: r.text,
      photoUrl: r.hasPhoto ? `/reviews/${r._id}/photo` : null,
    })),
  });
}

export async function publicReviewPhoto(req, res) {
  const r = await Review.findOne({ _id: safeId(req.params.id), published: true }).select('+photo');
  if (!r || !r.hasPhoto || !r.photo) throw new HttpError(404, 'Photo not found');
  res.set('Cross-Origin-Resource-Policy', 'cross-origin'); // website (another origin) shows these photos
  sendImage(res, r.photo.contentType, r.photo.data, 'public, max-age=300');
}

// ---- admin: site content ----

export async function getContent(req, res) {
  const key = contentKey(req.params.key);
  const doc = await SiteContent.findOne({ key });
  if (doc) return res.json(savedOut(key, doc));
  res.json(key === 'contact' ? { ...DEFAULT_CONTACT } : { ...DEFAULT_DOCS[key], updatedAt: null });
}

export async function putContent(req, res) {
  const key = contentKey(req.params.key);
  const v = new Validator(req.body);
  const b = v.body;
  let set;
  if (key === 'contact') {
    set = {
      email: v.email(b, 'email'),
      phone: v.str(b, 'phone', { label: 'Phone', required: false, max: 300 }),
      address: v.str(b, 'address', { label: 'Address', required: false, max: 300 }),
      hours: v.str(b, 'hours', { label: 'Hours', required: false, max: 300 }),
    };
    if (set.email && set.email.length > 300) v.fail('email', 'Email must be at most 300 characters');
  } else {
    set = {
      title: v.str(b, 'title', { label: 'Title', max: 150 }),
      body: v.str(b, 'body', { label: 'Body', max: 40000 }),
    };
  }
  v.done();
  const doc = await SiteContent.findOneAndUpdate({ key }, { $set: set, $setOnInsert: { key } }, { upsert: true, new: true, runValidators: true });
  res.json(savedOut(key, doc));
}

// ---- admin: FAQs ----

// Claims the "seeded" flag once; returns true only for the caller that claimed it.
async function claimFaqSeed() {
  const prev = await Meta.findOneAndUpdate({ key: 'faqsSeeded' }, { $setOnInsert: { value: true } }, { upsert: true, new: false });
  return !prev;
}

export async function listFaqs(_req, res) {
  if (await claimFaqSeed() && (await Faq.countDocuments()) === 0) {
    await Faq.insertMany(DEFAULT_FAQS.map((f, i) => ({ ...f, published: true, order: i })));
  }
  const items = await Faq.find().sort({ order: 1, createdAt: 1 });
  res.json({ items: items.map(faqOut) });
}

function faqFields(v, { partial }) {
  const b = v.body;
  const out = {};
  const has = (k) => b[k] !== undefined;
  if (!partial || has('question')) out.question = v.str(b, 'question', { label: 'Question', max: 300 });
  if (!partial || has('answer')) out.answer = v.str(b, 'answer', { label: 'Answer', max: 3000 });
  if (has('published')) out.published = v.bool(b, 'published', { label: 'Published' });
  if (has('order')) out.order = v.number(b, 'order', { label: 'Order', min: 0, max: 100000 });
  return out;
}

export async function createFaq(req, res) {
  const v = new Validator(req.body);
  const data = faqFields(v, { partial: false });
  v.done();
  await Meta.updateOne({ key: 'faqsSeeded' }, { $setOnInsert: { value: true } }, { upsert: true });
  if (data.order === undefined) {
    const last = await Faq.findOne().sort({ order: -1 }).lean();
    data.order = last ? last.order + 1 : 0;
  }
  const doc = await Faq.create(data);
  res.status(201).json(faqOut(doc));
}

export async function patchFaq(req, res) {
  const doc = await Faq.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'FAQ not found');
  const v = new Validator(req.body);
  const data = faqFields(v, { partial: true });
  v.done();
  for (const [k, val] of Object.entries(data)) if (val !== undefined) doc[k] = val;
  await doc.save();
  res.json(faqOut(doc));
}

export async function deleteFaq(req, res) {
  const doc = await Faq.findByIdAndDelete(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'FAQ not found');
  res.json({ message: 'Deleted' });
}

export async function reorderFaqs(req, res) {
  const v = new Validator(req.body);
  const ids = v.body.ids;
  if (!Array.isArray(ids) || ids.length > 500 || !ids.every((i) => typeof i === 'string' && mongoose.isValidObjectId(i))
    || new Set(ids).size !== ids.length) {
    v.fail('ids', 'ids must be a list of unique FAQ ids');
  }
  v.done();
  await Faq.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i } } } })));
  const items = await Faq.find().sort({ order: 1, createdAt: 1 });
  res.json({ items: items.map(faqOut) });
}

// ---- admin: reviews ----

function reviewFields(v, { partial }) {
  const b = v.body;
  const out = {};
  const has = (k) => b[k] !== undefined;
  if (!partial || has('firstName')) out.firstName = v.str(b, 'firstName', { label: 'First name', max: 60 });
  if (has('petName')) out.petName = v.str(b, 'petName', { label: 'Pet name', required: false, max: 60 });
  if (!partial || has('text')) out.text = v.str(b, 'text', { label: 'Review', max: 1500 });
  if (has('published')) out.published = v.bool(b, 'published', { label: 'Published' });
  if (has('order')) out.order = v.number(b, 'order', { label: 'Order', min: 0, max: 100000 });
  return out;
}

export async function listReviews(_req, res) {
  const items = await Review.find().sort({ order: 1, createdAt: 1 });
  res.json({ items: items.map(reviewOut) });
}

export async function createReview(req, res) {
  const v = new Validator(req.body);
  const data = reviewFields(v, { partial: false });
  const photo = parsePhoto(v, v.body.photo, 'photo');
  v.done();
  if (data.published === undefined) data.published = true;
  if (data.order === undefined) {
    const last = await Review.findOne().sort({ order: -1 }).lean();
    data.order = last ? last.order + 1 : 0;
  }
  if (photo) { data.photo = photo; data.hasPhoto = true; }
  const doc = await Review.create(data);
  res.status(201).json(reviewOut(doc));
}

export async function patchReview(req, res) {
  const doc = await Review.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Review not found');
  const v = new Validator(req.body);
  const data = reviewFields(v, { partial: true });
  const b = v.body;
  let photo;
  if (b.photo === null) photo = null;
  else if (b.photo !== undefined) {
    photo = parsePhoto(v, b.photo, 'photo');
    if (b.photo === '') v.fail('photo', 'Send null to remove the photo');
  }
  v.done();
  for (const [k, val] of Object.entries(data)) if (val !== undefined) doc[k] = val;
  if (photo === null) { doc.photo = undefined; doc.hasPhoto = false; }
  else if (photo) { doc.photo = photo; doc.hasPhoto = true; }
  await doc.save();
  res.json(reviewOut(doc));
}

export async function deleteReview(req, res) {
  const doc = await Review.findByIdAndDelete(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Review not found');
  res.json({ message: 'Deleted' });
}

export async function adminReviewPhoto(req, res) {
  const r = await Review.findById(safeId(req.params.id)).select('+photo');
  if (!r || !r.hasPhoto || !r.photo) throw new HttpError(404, 'Photo not found');
  sendImage(res, r.photo.contentType, r.photo.data, 'private, max-age=300');
}

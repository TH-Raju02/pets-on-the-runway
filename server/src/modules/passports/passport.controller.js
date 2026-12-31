import Booking from '../bookings/booking.model.js';
import { HttpError } from '../../shared/utils/httpError.js';
import { Validator } from '../../shared/utils/validate.js';
import { safeId } from '../../shared/utils/listing.js';
import { sendPassportsEmail, sendAdminAlert } from '../../shared/email.js';
import { ensurePassportIds, passportPdfFor } from './passport.service.js';

// ---- Pet Traveler Passports ----
// Issue (or regenerate) passports for every pet on a booking; needs the deposit marked as received.
export async function issuePassports(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  const v = new Validator(req.body);
  const nanny = v.str(v.body, 'flightNannyName', { label: 'Flight nanny name', max: 80 });
  const send = v.bool(v.body, 'sendEmail', { label: 'sendEmail' });
  const petNumber = v.body.petNumber === undefined ? undefined : Number(v.body.petNumber);
  if (petNumber !== undefined && !(Number.isInteger(petNumber) && petNumber >= 1 && petNumber <= doc.pets.length)) v.fail('petNumber', 'Unknown pet number');
  v.done();
  if (!doc.depositReceived) throw new HttpError(400, 'Mark the deposit as received before issuing passports.');
  if (doc.status === 'Cancelled') throw new HttpError(400, 'This booking is cancelled.');

  doc.flightNannyName = nanny;
  ensurePassportIds(doc);
  doc.passportIssuedAt = doc.passportIssuedAt || new Date();
  doc.passportIssuedBy = req.admin.email;
  await doc.save();

  let passportEmail = 'skipped';
  if (send !== false) {
    const files = [];
    const which = petNumber ? [petNumber - 1] : doc.pets.map((_p, i) => i);
    for (const i of which) files.push(await passportPdfFor(doc, i));
    const ok = await sendPassportsEmail(doc, files);
    passportEmail = ok ? 'sent' : 'not-sent';
    doc.passportEmail = { status: ok ? 'sent' : 'failed', at: new Date(), to: doc.customer.email };
    await doc.save();
    if (!ok) {
      sendAdminAlert(`Passport email FAILED for ${doc.reference}`, [
        `The passport email to ${doc.customer.email} could not be sent.`,
        'Open the booking in the admin dashboard, download the PDFs, and use Regenerate & email to try again.',
        'If this keeps failing, check the email (SMTP/Brevo) settings.',
      ]);
    }
  }
  res.json({ ...doc.toJSON(), passportEmail });
}

export async function downloadPassport(req, res) {
  const doc = await Booking.findById(safeId(req.params.id));
  if (!doc) throw new HttpError(404, 'Booking not found');
  const idx = Number(req.params.n) - 1;
  if (!Number.isInteger(idx) || !doc.passports.some((p) => p.petIndex === idx)) throw new HttpError(404, 'Passport not issued yet');
  const file = await passportPdfFor(doc, idx);
  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, no-store');
  res.send(file.content);
}

// Public QR verification: limited details only (never the owner's contact details).
export async function verifyPassport(req, res) {
  const token = String(req.params.token || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(token)) throw new HttpError(404, 'Passport not found');
  const b = await Booking.findOne({ 'passports.token': token });
  const rec = b?.passports.find((p) => p.token === token);
  if (!b || !rec) throw new HttpError(404, 'Passport not found');
  const pet = b.pets[rec.petIndex];
  res.set('Cache-Control', 'no-store');
  res.json({
    valid: b.status !== 'Cancelled' && b.depositReceived,
    bookingStatus: b.status === 'Cancelled' ? 'Cancelled' : b.status === 'Completed' ? 'Completed' : b.depositReceived ? 'Confirmed' : 'Pending',
    passportNumber: rec.number,
    petName: pet.name,
    animalType: pet.animalType,
    route: { from: `${b.pickup.airport}, ${b.pickup.city}`, to: `${b.dropoff.airport}, ${b.dropoff.city}` },
    travelDate: b.preferredTravelDate,
    transportMethod: b.transportMethod,
    issuedAt: b.passportIssuedAt,
  });
}

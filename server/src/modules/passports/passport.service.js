import crypto from 'node:crypto';
import Photo from '../bookings/photo.model.js';
import { env } from '../../config/env.js';
import { renderPassportPdf } from './passport.pdf.js';

export const passportNumber = (booking, petIndex) => `${booking.reference}-${petIndex + 1}`;

// Gives every pet its own passport number + verification token (kept if already issued).
export function ensurePassportIds(booking) {
  booking.pets.forEach((_pet, i) => {
    if (!booking.passports.some((p) => p.petIndex === i)) {
      booking.passports.push({ petIndex: i, number: passportNumber(booking, i), token: crypto.randomBytes(12).toString('base64url') });
    }
  });
}

export async function passportPdfFor(booking, petIndex) {
  const pet = booking.pets[petIndex];
  const rec = booking.passports.find((p) => p.petIndex === petIndex);
  if (!pet || !rec) return null;
  const ph = await Photo.findOne({ bookingReference: booking.reference, petIndex });
  // PDF supports JPEG and PNG only; the website always sends JPEG.
  const photo = ph && /^image\/(jpeg|png)$/.test(ph.contentType) ? ph.data : null;
  const pdf = await renderPassportPdf({
    passportNumber: rec.number,
    bookingRef: booking.reference,
    petName: pet.name,
    animal: pet.animalType,
    breed: pet.breed,
    sex: pet.sex === 'Unknown' ? '' : pet.sex,
    color: pet.color,
    dob: pet.dateOfBirth,
    weight: pet.weightLbs,
    microchip: pet.microchipNumber,
    owner: booking.customer.fullName,
    mode: booking.transportMethod === 'Air' ? `Air${booking.flightOption ? ` · ${booking.flightOption}` : ''}` : 'Ground',
    travelDate: booking.preferredTravelDate,
    from: booking.pickup,
    to: booking.dropoff,
    nannyName: booking.flightNannyName,
    usdaLine: env.passportUsdaLine,
    issuedAt: booking.passportIssuedAt || new Date(),
    depositAt: booking.depositReceivedAt,
    verifyUrl: `${env.siteUrl}/verify/${rec.token}`,
    photo,
  });
  const safe = pet.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || `pet${petIndex + 1}`;
  return { filename: `${rec.number}-${safe}.pdf`, content: pdf };
}

import Booking from './booking.model.js';
import Photo from './photo.model.js';
import { createWithReference } from '../../shared/utils/reference.js';
import * as mail from '../../shared/email.js';
import { parseBooking } from './bookings.validation.js';

export async function createBooking(req, res) {
  const { customer, pets, carrier, pickup, dropoff, preferredTravelDate, dateFlexible, transportMethod, flightOption, specialInstructions, standby, payment } = parseBooking(req.body);

  const photos = pets.map((p) => p._photo);
  pets.forEach((p) => delete p._photo);

  const now = new Date();
  const booking = await createWithReference(Booking, 'POR', {
    customer, pets, carrier, pickup, dropoff, preferredTravelDate, dateFlexible, transportMethod, flightOption,
    specialInstructions,
    acknowledgements: { standbyDisclaimer: standby, paymentTerms: payment, acceptedAt: now },
    status: 'New Request',
    statusHistory: [{ status: 'New Request', changedAt: now, changedBy: null }],
  });
  // Save photos (if any) and link them to each pet.
  const saved = await Promise.all(photos.map((ph, i) => (ph
    ? Photo.create({ bookingReference: booking.reference, petIndex: i, ...ph }) : null)));
  if (saved.some(Boolean)) {
    saved.forEach((ph, i) => { if (ph) booking.pets[i].photoUrl = `/admin/photos/${ph._id}`; });
    await booking.save();
  }
  mail.notifyNewBooking(booking);
  mail.sendBookingConfirmation(booking);
  res.status(201).json({ message: 'Booking request received', reference: booking.reference, confirmationEmail: mail.isEmailConfigured() });
}

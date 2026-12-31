import { BOOKING_STATUSES, TRANSPORT_METHODS, FLIGHT_OPTIONS } from '../../config/constants.js';
import { parseDay } from '../../shared/utils/query.js';
import { orSearch } from '../../shared/utils/listing.js';

// Filters shared by the bookings list and the bookings CSV export.
export const bookingFilter = (q) => {
  const filter = orSearch(q, ['reference', 'customer.fullName', 'customer.email', 'customer.phone', 'pets.name',
    'pickup.city', 'pickup.airport', 'dropoff.city', 'dropoff.airport']);
  if (BOOKING_STATUSES.includes(q.status)) filter.status = q.status;
  if (TRANSPORT_METHODS.includes(q.transportMethod)) filter.transportMethod = q.transportMethod;
  if (FLIGHT_OPTIONS.includes(q.flightOption)) filter.flightOption = q.flightOption;
  const from = parseDay(q.from, false);
  const to = parseDay(q.to, true);
  if (from || to) filter.preferredTravelDate = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  return filter;
};

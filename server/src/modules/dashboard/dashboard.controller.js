import Booking from '../bookings/booking.model.js';
import Breeder from '../applications/breeder.model.js';
import Nanny from '../applications/nanny.model.js';
import { BOOKING_STATUSES } from '../../config/constants.js';

export async function stats(_req, res) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const [nb, nbr, nn, nwb, nwbr, nwn, byStatus] = await Promise.all([
    Booking.countDocuments(), Breeder.countDocuments(), Nanny.countDocuments(),
    Booking.countDocuments({ createdAt: { $gte: weekAgo } }),
    Breeder.countDocuments({ createdAt: { $gte: weekAgo } }),
    Nanny.countDocuments({ createdAt: { $gte: weekAgo } }),
    Booking.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
  ]);
  const bookingsByStatus = Object.fromEntries(BOOKING_STATUSES.map((s) => [s, 0]));
  for (const r of byStatus) if (r._id in bookingsByStatus) bookingsByStatus[r._id] = r.n;

  const [rb, rbr, rn] = await Promise.all([
    Booking.find().sort('-createdAt').limit(10).lean(),
    Breeder.find().sort('-createdAt').limit(10).lean(),
    Nanny.find().sort('-createdAt').limit(10).lean(),
  ]);
  const recentActivity = [
    ...rb.map((b) => ({ type: 'booking', id: String(b._id), reference: b.reference, title: `${b.customer.fullName}: ${b.pets.map((p) => p.name).join(', ')}`, status: b.status, createdAt: b.createdAt })),
    ...rbr.map((b) => ({ type: 'breeder', id: String(b._id), reference: b.reference, title: b.businessName, status: b.status, createdAt: b.createdAt })),
    ...rn.map((n) => ({ type: 'nanny', id: String(n._id), reference: n.reference, title: n.fullName, status: n.status, createdAt: n.createdAt })),
  ].sort((a, b) => b.createdAt - a.createdAt).slice(0, 10);

  const startOfToday = new Date(); startOfToday.setUTCHours(0, 0, 0, 0);
  const in30 = new Date(startOfToday.getTime() + 31 * 24 * 3600 * 1000);
  const up = await Booking.find({
    status: { $in: ['Booked', 'Deposit Received', 'Awaiting Confirmation'] },
    preferredTravelDate: { $gte: startOfToday, $lt: in30 },
  }).sort('preferredTravelDate').limit(10).lean();
  const upcomingDeliveries = up.map((b) => ({
    id: String(b._id), reference: b.reference, customerName: b.customer.fullName, petNames: b.pets.map((p) => p.name),
    preferredTravelDate: b.preferredTravelDate,
    route: `${b.pickup.airport} ${b.pickup.city} -> ${b.dropoff.airport} ${b.dropoff.city}`,
    status: b.status,
  }));

  res.json({
    counts: { bookings: nb, breeders: nbr, nannies: nn },
    bookingsByStatus,
    newThisWeek: { bookings: nwb, breeders: nwbr, nannies: nwn },
    recentActivity,
    upcomingDeliveries,
  });
}

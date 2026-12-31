import Booking from './booking.model.js';
import { day } from '../../shared/utils/csv.js';
import { sendCsv } from '../../shared/utils/listing.js';
import { bookingFilter } from './bookings.query.js';

export async function exportBookingsCsv(req, res) {
  const rows = await Booking.find(bookingFilter(req.query)).sort('-createdAt').limit(10000).lean();
  sendCsv(res, 'bookings', [
    { header: 'Reference', value: (b) => b.reference },
    { header: 'Submitted', value: (b) => day(b.createdAt) },
    { header: 'Status', value: (b) => b.status },
    { header: 'Customer', value: (b) => b.customer.fullName },
    { header: 'Email', value: (b) => b.customer.email },
    { header: 'Phone', value: (b) => b.customer.phone },
    { header: 'Pets', value: (b) => b.pets.map((p) => `${p.name} (${p.animalType}${p.breed ? `, ${p.breed}` : ''}, ${p.weightLbs} lbs)`).join('; ') },
    { header: 'Sex / color', value: (b) => b.pets.map((p) => `${p.name}: ${[p.sex, p.color].filter(Boolean).join(' / ') || '-'}`).join('; ') },
    { header: 'Microchip', value: (b) => b.pets.map((p) => `${p.name}: ${p.microchipNumber || '-'}`).join('; ') },
    { header: 'Service animal', value: (b) => b.pets.map((p) => `${p.name}: ${p.serviceAnimal ? 'Yes' : 'No'}`).join('; ') },
    { header: 'Pickup', value: (b) => `${b.pickup.airport}, ${b.pickup.city}` },
    { header: 'Drop-off', value: (b) => `${b.dropoff.airport}, ${b.dropoff.city}` },
    { header: 'Travel date', value: (b) => day(b.preferredTravelDate) },
    { header: 'Date flexible', value: (b) => (b.dateFlexible ? 'Yes' : 'No') },
    { header: 'Transport', value: (b) => b.transportMethod },
    { header: 'Flight option', value: (b) => b.flightOption || '' },
    { header: 'Deposit received', value: (b) => (b.depositReceived ? 'Yes' : 'No') },
    { header: 'Deposit date', value: (b) => day(b.depositReceivedAt) },
    { header: 'Special instructions', value: (b) => b.specialInstructions },
    { header: 'Admin notes', value: (b) => b.adminNotes },
  ], rows);
}

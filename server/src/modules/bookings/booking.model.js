import mongoose from 'mongoose';
import { BOOKING_STATUSES, TRANSPORT_METHODS, FLIGHT_OPTIONS, ANIMAL_TYPES } from '../../config/constants.js';
import { toJSONOptions } from '../../shared/db/transform.js';

const place = { airport: { type: String, required: true }, city: { type: String, required: true } };

const bookingSchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  customer: {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
  },
  pets: [new mongoose.Schema({
    name: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    animalType: { type: String, enum: ANIMAL_TYPES, required: true },
    breed: { type: String, default: '' },
    weightLbs: { type: Number, required: true },
    serviceAnimal: { type: Boolean, default: false },
    sex: { type: String, enum: ['', 'Male', 'Female', 'Unknown'], default: '' },
    color: { type: String, default: '' },
    microchipNumber: { type: String, default: '' },
    photoUrl: { type: String, default: null },
  }, { _id: false })],
  carrier: {
    length: { type: Number, default: null },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    unit: { type: String, default: 'in' },
  },
  pickup: place,
  dropoff: place,
  preferredTravelDate: { type: Date, required: true },
  dateFlexible: { type: Boolean, default: false },
  transportMethod: { type: String, enum: TRANSPORT_METHODS, required: true },
  flightOption: { type: String, enum: FLIGHT_OPTIONS, default: undefined },
  specialInstructions: { type: String, default: '' },
  acknowledgements: {
    standbyDisclaimer: { type: Boolean, default: false },
    paymentTerms: { type: Boolean, default: false },
    acceptedAt: { type: Date },
  },
  status: { type: String, enum: BOOKING_STATUSES, default: 'New Request' },
  statusHistory: [new mongoose.Schema({
    status: String,
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, default: null },
  }, { _id: false })],
  depositReceived: { type: Boolean, default: false },
  depositReceivedAt: { type: Date, default: null },
  passportIssuedAt: { type: Date, default: null },
  passportIssuedBy: { type: String, default: null },
  flightNannyName: { type: String, default: '' },
  passportEmail: { status: { type: String, enum: ['', 'sent', 'failed'], default: '' }, at: { type: Date, default: null }, to: { type: String, default: '' } },
  passports: [new mongoose.Schema({
    petIndex: { type: Number, required: true },
    number: { type: String, required: true },
    token: { type: String, required: true },
  }, { _id: false })],
  adminNotes: { type: String, default: '' },
}, { timestamps: true, toJSON: toJSONOptions });

bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ 'passports.token': 1 });
bookingSchema.index({ preferredTravelDate: 1 });

export default mongoose.model('Booking', bookingSchema);

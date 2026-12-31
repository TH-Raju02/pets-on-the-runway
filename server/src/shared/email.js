import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transport;
const smtpConfigured = () => Boolean(env.smtp.host && env.notifyEmail);
export const isEmailConfigured = smtpConfigured;

function getTransport() {
  if (!transport) {
    transport = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transport;
}

// Fire-and-forget safe: never throws.
export async function sendAdminAlert(subject, lines) {
  try {
    if (!smtpConfigured()) {
      console.log(`[email] SMTP not configured, skipping alert: ${subject}`);
      return false;
    }
    await getTransport().sendMail({
      from: env.smtp.from,
      to: env.notifyEmail,
      subject,
      text: lines.join('\n'),
    });
    return true;
  } catch (err) {
    console.error(`[email] failed to send "${subject}": ${err.message}`);
    return false;
  }
}

// Confirmation to the customer. Never throws.
export async function sendBookingConfirmation(b) {
  try {
    if (!smtpConfigured()) { console.log(`[email] SMTP not configured, skipping confirmation for ${b.reference}`); return false; }
    const ground = b.transportMethod === 'Ground';
    await getTransport().sendMail({
      from: env.smtp.from,
      to: b.customer.email,
      replyTo: env.notifyEmail,
      subject: `We received your booking request ${b.reference}`,
      text: [
        `Hi ${b.customer.fullName},`,
        '',
        'Thank you for choosing Pets on the Runway. We have received your transportation request.',
        '',
        `Booking reference: ${b.reference}`,
        `Pets: ${b.pets.map((p) => p.name).join(', ')}`,
        `Route: ${route(b)}`,
        `Preferred travel date: ${b.preferredTravelDate.toISOString().slice(0, 10)}${b.dateFlexible ? ' (flexible)' : ''}`,
        `Transportation: ${b.transportMethod}${b.flightOption ? ` (${b.flightOption})` : ''}`,
        '',
        'What happens next:',
        ground
          ? '1. We review your request and email you a separate quote for ground transportation.'
          : '1. We review your request and email you a quote and payment instructions.',
        '2. A $250 nonrefundable deposit confirms your booking. The remaining balance is paid to the flight nanny at the destination.',
        '3. Once the deposit is received, your booking is confirmed.',
        '',
        `Please keep your reference number and quote it in any message to us. Questions? Reply to this email or write to ${env.notifyEmail || 'petsontherunway@yahoo.com'}.`,
        '',
        'Pets on the Runway',
      ].join('\n'),
    });
    return true;
  } catch (err) {
    console.error(`[email] failed to send confirmation for ${b.reference}: ${err.message}`);
    return false;
  }
}

const route = (b) => `${b.pickup.airport}, ${b.pickup.city} -> ${b.dropoff.airport}, ${b.dropoff.city}`;

export const notifyNewBooking = (b) => sendAdminAlert(`New booking request ${b.reference}`, [
  `Reference: ${b.reference}`,
  `Customer: ${b.customer.fullName} <${b.customer.email}> ${b.customer.phone}`,
  `Pets: ${b.pets.map((p) => `${p.name} (${p.animalType}, ${p.weightLbs} lbs)`).join('; ')}`,
  `Route: ${route(b)}`,
  `Travel date: ${b.preferredTravelDate.toISOString().slice(0, 10)}${b.dateFlexible ? ' (flexible)' : ''}`,
  `Method: ${b.transportMethod}${b.flightOption ? ` / ${b.flightOption}` : ''}`,
  b.specialInstructions ? `Notes: ${b.specialInstructions}` : '',
]);
export const notifyNewBreeder = (a) => sendAdminAlert(`New breeder application ${a.reference}`, [
  `Reference: ${a.reference}`, `Business: ${a.businessName}`, `Contact: ${a.contactName} <${a.email}> ${a.phone}`,
  `Animals: ${a.animalTypes.join(', ')}`, `Volume: ${a.averageTransportVolume}`, `Frequency: ${a.transportFrequency}`,
]);
export const notifyNewNanny = (a) => sendAdminAlert(`New flight nanny application ${a.reference}`, [
  `Reference: ${a.reference}`, `Name: ${a.fullName} <${a.email}> ${a.phone}`, `Home airport: ${a.homeAirport}`,
]);
export const notifyNewContact = (m) => sendAdminAlert(`New contact message from ${m.name}`, [
  `From: ${m.name} <${m.email}>`, '', m.message,
]);

// Passports for the customer: one email, one PDF per pet. Never throws.
export async function sendPassportsEmail(b, files) {
  try {
    if (!smtpConfigured()) { console.log(`[email] SMTP not configured, skipping passports for ${b.reference}`); return false; }
    const many = files.length > 1;
    await getTransport().sendMail({
      from: env.smtp.from,
      to: b.customer.email,
      replyTo: env.notifyEmail,
      subject: `${many ? 'Pet Traveler Passports' : 'Pet Traveler Passport'} for ${b.pets.map((p) => p.name).join(', ')} (${b.reference})`,
      text: [
        `Hi ${b.customer.fullName},`,
        '',
        `Your deposit is confirmed. ${many ? 'Your pets\' Pet Traveler Passports are' : 'Your pet\'s Pet Traveler Passport is'} attached to this email as ${many ? 'PDF files, one per pet' : 'a PDF file'}.`,
        '',
        `Booking reference: ${b.reference}`,
        `Route: ${route(b)}`,
        `Flight nanny: ${b.flightNannyName}`,
        '',
        'Each passport has a QR code that opens a secure verification page. It shows only the passport number, pet name, route and travel date.',
        'This is a company-issued pet travel record from Pets on the Runway LLC. It is not an official government document or an airline ticket, and it does not replace official travel or veterinary documents.',
        '',
        `Questions? Reply to this email or write to ${env.notifyEmail || 'petsontherunway@yahoo.com'}.`,
        '',
        'Pets on the Runway',
      ].join('\n'),
      attachments: files.map((f) => ({ filename: f.filename, content: f.content, contentType: 'application/pdf' })),
    });
    return true;
  } catch (err) {
    console.error(`[email] failed to send passports for ${b.reference}: ${err.message}`);
    return false;
  }
}

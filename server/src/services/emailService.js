import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transport;
const smtpConfigured = () => Boolean(env.smtp.host && env.notifyEmail);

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

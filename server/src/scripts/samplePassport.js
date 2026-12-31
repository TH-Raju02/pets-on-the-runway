// Writes a sample passport PDF (fake data): node src/scripts/samplePassport.js out.pdf [photo.jpg]
import fs from 'node:fs';
import { renderPassportPdf } from '../modules/passports/passport.pdf.js';

const [out = 'sample-passport.pdf', photoPath, mode] = process.argv.slice(2);
const pdf = await renderPassportPdf({
  passportNumber: 'POR-7K3Q9X-1', bookingRef: 'POR-7K3Q9X', petName: 'Biscuit', animal: 'Dog', breed: 'Golden Retriever',
  sex: 'Female', color: 'Golden', dob: '2025-03-14', weight: 24, microchip: '985 112 004 551 233',
  owner: 'Jane Doe', mode: 'Air · Confirmed Ticket', travelDate: '2027-02-12',
  from: { airport: 'LAX', city: 'Los Angeles' }, to: { airport: 'JFK', city: 'New York' },
  nannyName: 'Maria Lopez', issuedAt: '2027-02-05', depositAt: '2027-02-05',
  verifyUrl: 'https://pet-on-the-runway-web.netlify.app/verify/SAMPLE',
  photo: photoPath ? fs.readFileSync(photoPath) : null,
}, { spread: mode === 'spread' });
fs.writeFileSync(out, pdf);
console.log('wrote', out, pdf.length, 'bytes');

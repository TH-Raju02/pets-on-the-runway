import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'node:fs';

const LOGO = fs.readFileSync(new URL('../assets/logo.png', import.meta.url));
export const DISCLAIMER = 'This is a company-issued pet travel record from Pets on the Runway LLC. It is not an official government document or an airline ticket, and it does not replace official travel or veterinary documents.';

// Pet Traveler Passport PDF: page 1 = cover, page 2 = open passport spread.
// Pure vector drawing (no browser needed), so it runs on the small Render instance.

const NAVY = '#0F2A43', BLUE = '#2e6a9d', MUTED = '#587289', ORANGE = '#F2994A', GREEN = '#2e9b5b', LINE = '#9eb6d3';
const H = 610, PW = 430;

const clean = (s) => String(s ?? '').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '').trim();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDate(d) {
  if (!d) return '';
  const x = new Date(d);
  return `${String(x.getUTCDate()).padStart(2, '0')} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
}
const yymmdd = (d) => { const x = new Date(d); return `${String(x.getUTCFullYear()).slice(2)}${String(x.getUTCMonth() + 1).padStart(2, '0')}${String(x.getUTCDate()).padStart(2, '0')}`; };

function checkDigit(s) {
  const w = [7, 3, 1]; let sum = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; const v = c === '<' ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55;
    sum += v * w[i % 3];
  }
  return String(sum % 10);
}
const mrzClean = (s) => clean(s).toUpperCase().replace(/[^A-Z0-9]/g, '<');
export function buildMrz(p) {
  const l1 = `P<POR<${mrzClean(p.petName).replace(/<+/g, '<')}`.padEnd(44, '<').slice(0, 44);
  const num = mrzClean(p.passportNumber).replace(/</g, '').padEnd(12, '<').slice(0, 12);
  const body = `${num}${checkDigit(num)}${mrzClean(p.animal).slice(0, 3).padEnd(3, '<')}${yymmdd(p.dob)}${p.sex ? p.sex[0].toUpperCase() : '<'}${mrzClean(p.color).slice(0, 8)}`;
  const l2 = body.padEnd(43, '<').slice(0, 43) + checkDigit(body.padEnd(43, '<').slice(0, 43));
  return [l1, l2];
}

function gold(doc, x1, y1, x2, y2) {
  return doc.linearGradient(x1, y1, x2, y2).stop(0, '#8a6a21').stop(0.3, '#f3d98a').stop(0.5, '#b98f33').stop(0.72, '#f7e3a3').stop(1, '#9a7424');
}
function paw(doc, cx, cy, s, fill) {
  doc.save().translate(cx, cy).scale(s);
  doc.ellipse(0, 8, 9, 7.5).ellipse(-10, -4, 3.6, 5).ellipse(-3.6, -10, 3.6, 5).ellipse(3.6, -10, 3.6, 5).ellipse(10, -4, 3.6, 5);
  doc.fill(fill);
  doc.restore();
}
function plane(doc, cx, cy, s, fill, rot = 45) { // simple airplane silhouette
  doc.save().translate(cx, cy).scale(s).rotate(rot);
  doc.path('M0 -22 C2.5 -22 3.5 -18 3.5 -14 L3.5 -5 L22 5 L22 9 L3.5 4 L3.5 14 L8 18 L8 21 L0 19 L-8 21 L-8 18 L-3.5 14 L-3.5 4 L-22 9 L-22 5 L-3.5 -5 L-3.5 -14 C-3.5 -18 -2.5 -22 0 -22 Z');
  doc.fill(fill);
  doc.restore();
}
function text(doc, str, x, y, { size = 10, font = 'Helvetica', color = NAVY, spacing = 0, width, align = 'left' } = {}) {
  doc.font(font).fontSize(size).fillColor(color);
  doc.text(clean(str), x, y, { lineBreak: false, characterSpacing: spacing, width, align });
}
function fit(doc, str, font, size, maxW, min = 7) {
  doc.font(font);
  let s = size;
  while (s > min && doc.fontSize(s).widthOfString(clean(str)) > maxW) s -= 0.5;
  return s;
}
function field(doc, label, value, x, y, w, size = 12.5) {
  text(doc, label.toUpperCase(), x, y, { size: 7, color: MUTED, spacing: 1 });
  const v = value || '-';
  text(doc, v, x, y + 10, { size: fit(doc, v, 'Helvetica-Bold', size, w), font: 'Helvetica-Bold' });
}
function qr(doc, url, x, y, size) {
  const q = QRCode.create(url, { errorCorrectionLevel: 'M' }).modules;
  const n = q.size, quiet = 2, cell = size / (n + quiet * 2);
  doc.rect(x, y, size, size).fill('#ffffff');
  doc.fillColor(NAVY);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.get(r, c)) doc.rect(x + (c + quiet) * cell, y + (r + quiet) * cell, cell + 0.15, cell + 0.15).fill();
  doc.rect(x, y, size, size).lineWidth(0.6).stroke('#b7c9de');
}

function stamp(doc, cx, cy, w, h, round, color, rot, lines) {
  doc.save().translate(cx, cy).rotate(rot).opacity(0.82);
  doc.lineWidth(2.4).strokeColor(color);
  if (round) { doc.circle(0, 0, w / 2).stroke(); doc.lineWidth(0.8).circle(0, 0, w / 2 - 5).stroke(); }
  else doc.roundedRect(-w / 2, -h / 2, w, h, 8).stroke();
  const total = lines.reduce((a, l) => a + l.size + 3, 0);
  let y = -total / 2;
  for (const l of lines) { text(doc, l.t, -w / 2, y, { size: l.size, font: l.bold === false ? 'Helvetica' : 'Helvetica-Bold', color, spacing: 0.8, width: w, align: 'center' }); y += l.size + 3; }
  doc.restore();
}

function cover(doc) {
  doc.addPage({ size: [PW, H], margin: 0 });
  const g = doc.linearGradient(0, 0, PW, H).stop(0, '#17406a').stop(0.6, '#0a2340').stop(1, '#071a30');
  doc.rect(0, 0, PW, H).fill(g);
  // fine woven texture
  doc.save().opacity(0.05).lineWidth(0.4).strokeColor('#ffffff');
  for (let r = 6; r < 520; r += 5) doc.circle(PW / 2, H / 2, r).stroke();
  doc.restore();
  doc.save().opacity(0.5).moveTo(14, 0).lineTo(14, H).lineWidth(2).stroke('#000000').restore();
  const gf = gold(doc, 0, 0, PW, 220);
  text(doc, 'PETS ON THE RUNWAY', 0, 66, { size: 15, font: 'Helvetica-Bold', color: gf, spacing: 7, width: PW, align: 'center' });
  text(doc, 'PET TRAVELER', 0, 98, { size: 37, font: 'Times-Bold', color: gf, spacing: 3, width: PW, align: 'center' });
  text(doc, 'PASSPORT', 0, 152, { size: 27, font: 'Times-Bold', color: gf, spacing: 9, width: PW, align: 'center' });
  // official logo in a gold frame
  const fx = PW / 2 - 100, fy = 215, fs = 200;
  const e = gold(doc, fx, fy, fx + fs, fy + fs);
  doc.roundedRect(fx - 10, fy - 10, fs + 20, fs + 20, 22).lineWidth(2.5).stroke(e);
  doc.roundedRect(fx - 5, fy - 5, fs + 10, fs + 10, 18).lineWidth(0.8).stroke(e);
  doc.save().roundedRect(fx, fy, fs, fs, 14).clip();
  doc.image(LOGO, fx, fy, { width: fs, height: fs });
  doc.restore();
  doc.moveTo(PW / 2 - 40, fy + fs + 34).lineTo(PW / 2 + 40, fy + fs + 34).lineWidth(1.5).stroke(e);
  text(doc, 'COMPANY-ISSUED PET TRAVEL RECORD', 0, fy + fs + 46, { size: 8.5, font: 'Helvetica-Bold', color: gold(doc, 0, 0, PW, 40), spacing: 2.5, width: PW, align: 'center' });
  // chip symbol
  doc.save().roundedRect(PW / 2 - 26, H - 82, 52, 36, 7).lineWidth(2.5).stroke('#d9b45a');
  doc.roundedRect(PW / 2 - 11, H - 71, 22, 14, 3).lineWidth(2).stroke('#d9b45a').restore();
}

function leftPage(doc, ox, p, spread) {
  const g = doc.linearGradient(ox, 0, ox + PW, 0).stop(0, '#eef2f9').stop(0.2, '#f7f9fd').stop(0.88, '#f2f6fb').stop(1, '#dfe6f0');
  doc.rect(ox, 0, PW, H).fill(g);
  security(doc, ox, 1);
  // globe
  doc.save().opacity(0.4).translate(ox + 170, 322).lineWidth(0.5).strokeColor('#6a8fc0');
  doc.circle(0, 0, 200);
  doc.stroke();
  for (const [rx, ry] of [[200, 66], [200, 133], [66, 200], [133, 200]]) doc.ellipse(0, 0, rx, ry).stroke();
  doc.moveTo(-200, 0).lineTo(200, 0).stroke().moveTo(0, -200).lineTo(0, 200).stroke();
  doc.moveTo(-160, 80).bezierCurveTo(-40, -140, 80, -120, 176, -40).lineWidth(1.2).dash(3, { space: 3.5 }).stroke(ORANGE).undash();
  doc.circle(-160, 80, 3).fill(ORANGE); doc.circle(176, -40, 3).fill(ORANGE);
  doc.restore();
  // paw box
  doc.save().roundedRect(ox + 34, 38, 362, 150, 10).fillOpacity(0.55).fillAndStroke('#ffffff', LINE).restore();
  doc.save().circle(ox + 34 + 24 + 54, 38 + 75, 54).lineWidth(1.5).dash(4, { space: 3 }).stroke(LINE).undash();
  paw(doc, ox + 112, 113, 1.9, LINE); doc.restore();
  text(doc, "YOUR PET'S PAW PRINT", ox + 194, 98, { size: 11, font: 'Helvetica-Bold', color: BLUE, spacing: 2 });
  text(doc, 'Space for a paw print or notes', ox + 194, 116, { size: 11.5, color: '#4f6a82' });
  text(doc, 'from the flight nanny.', ox + 194, 131, { size: 11.5, color: '#4f6a82' });
  // information stamps (facts from the booking)
  stamp(doc, ox + 100, 300, 132, 132, true, BLUE, -12, [{ t: 'BOOKED', size: 13 }, { t: p.from.airport, size: 12 }, { t: fmtDate(p.travelDate), size: 9, bold: false }]);
  stamp(doc, ox + 300, 305, 160, 80, false, '#b4541b', 7, [{ t: `${p.from.airport}  >  ${p.to.airport}`, size: 13 }, { t: p.to.city.toUpperCase(), size: 9, bold: false }, { t: p.mode.toUpperCase(), size: 8.5, bold: false }]);
  stamp(doc, ox + 190, 430, 108, 108, true, GREEN, 9, [{ t: 'FLIGHT NANNY', size: 9.5 }, { t: p.nannyName || '-', size: fit(doc, p.nannyName || '-', 'Helvetica-Bold', 11, 84, 7) }]);
  doc.save().moveTo(ox + 34, 528).lineTo(ox + 396, 528).lineWidth(1).stroke('#b7c9de').restore();
  text(doc, 'Pets on the Runway LLC · Pet transportation with a flight nanny', ox, 540, { size: 9, color: MUTED, width: PW, align: 'center' });
  doc.font('Helvetica').fontSize(8.5).fillColor(MUTED).text(DISCLAIMER, ox + 40, 555, { width: PW - 80, align: 'center', lineGap: 1 });
  if (spread) gutter(doc, ox + PW - 46, 46, false);
}
function security(doc, ox, seed) {
  doc.save().opacity(0.28).lineWidth(0.4);
  doc.rect(ox, 0, PW, H).clip();
  for (let r = 6; r < 520; r += 6) doc.circle(ox + 60 + seed * 280, 150, r).stroke('#7896d7');
  for (let r = 8; r < 420; r += 8) doc.circle(ox + 380 - seed * 300, 500, r).stroke('#a078c8');
  doc.restore();
}
function gutter(doc, x, w, rightPage) {
  const g = rightPage ? doc.linearGradient(x, 0, x + w, 0).stop(0, '#0F2A43', 0.22).stop(1, '#0F2A43', 0)
    : doc.linearGradient(x, 0, x + w, 0).stop(0, '#0F2A43', 0).stop(1, '#0F2A43', 0.22);
  doc.rect(x, 0, w, H).fill(g);
}

function rightPage(doc, ox, p, spread) {
  const g = doc.linearGradient(ox, 0, ox + PW, 0).stop(0, '#dfe6f0').stop(0.12, '#f2f6fb').stop(0.8, '#f7f9fd').stop(1, '#eef2f9');
  doc.rect(ox, 0, PW, H).fill(g);
  security(doc, ox, 0);
  // faint ghost photo
  if (p.photo) {
    try {
      doc.save().opacity(0.07);
      doc.circle(ox + 290, 440, 110).clip();
      doc.image(p.photo, ox + 180, 320, { cover: [220, 240] });
      doc.restore();
    } catch { /* ignore */ }
  }
  const x0 = ox + 30;
  doc.save().roundedRect(x0, 12, 34, 34, 6).clip(); doc.image(LOGO, x0, 12, { width: 34, height: 34 }); doc.restore();
  doc.roundedRect(x0, 12, 34, 34, 6).lineWidth(0.6).stroke('#b7c9de');
  text(doc, 'PET TRAVELER PASSPORT', x0 + 44, 20, { size: 15, font: 'Times-Bold', color: '#17406a', spacing: 1.6 });
  text(doc, 'PETS ON THE RUNWAY LLC', x0 + 44, 38, { size: 7, color: MUTED, spacing: 1.4 });
  doc.moveTo(x0, 52).lineTo(ox + 400, 52).lineWidth(2).stroke(BLUE);
  for (const [l, v, x] of [['Type', 'P', 0], ['Code', 'POR', 50], ['Passport no.', p.passportNumber, 110], ['Booking ref.', p.bookingRef, 250]]) {
    text(doc, l.toUpperCase(), x0 + x, 78, { size: 8, color: MUTED, spacing: 1 });
    text(doc, v, x0 + x, 89, { size: 13, font: 'Helvetica-Bold' });
  }
  // photo
  const px = x0, py = 116, pwid = 140, phgt = 178;
  doc.save().rect(px - 3, py - 3, pwid + 6, phgt + 6).fill('#ffffff').restore();
  doc.save().rect(px, py, pwid, phgt).clip();
  if (p.photo) { try { doc.image(p.photo, px, py, { cover: [pwid, phgt] }); } catch { p.photo = null; } }
  if (!p.photo) { doc.rect(px, py, pwid, phgt).fill('#e3ecf6'); paw(doc, px + 70, py + 82, 3.4, LINE); }
  doc.restore();
  doc.rect(px - 3, py - 3, pwid + 6, phgt + 6).lineWidth(0.8).stroke('#b7c9de');
  // fields
  const fx = ox + 186;
  text(doc, 'PET NAME', fx, 112, { size: 7, color: MUTED, spacing: 1 });
  text(doc, p.petName.toUpperCase(), fx, 122, { size: fit(doc, p.petName.toUpperCase(), 'Helvetica-Bold', 17, 214, 9), font: 'Helvetica-Bold', spacing: 0.5 });
  field(doc, 'Animal', p.animal, fx, 152, 100); field(doc, 'Breed', p.breed, fx + 114, 152, 100);
  field(doc, 'Sex', p.sex, fx, 184, 100); field(doc, 'Color', p.color, fx + 114, 184, 100);
  field(doc, 'Date of birth', fmtDate(p.dob), fx, 216, 100); field(doc, 'Weight', `${p.weight} lbs`, fx + 114, 216, 100);
  field(doc, 'Microchip no.', p.microchip, fx, 248, 140);
  // seal
  const sc = doc.linearGradient(ox + 338, 232, ox + 400, 294).stop(0, '#cfe9f8').stop(0.35, '#ffffff').stop(0.65, '#b7d6f0').stop(1, '#f1e6ff');
  doc.circle(ox + 369, 263, 31).fillAndStroke(sc, '#8fb4d6');
  plane(doc, ox + 369, 263, 0.7, BLUE);
  // lower
  doc.save().moveTo(x0, 316).lineTo(ox + 400, 316).lineWidth(0.8).dash(3, { space: 3 }).stroke(LINE).undash().restore();
  const cw = 112;
  [['Owner', p.owner, 0, 0], ['Transportation', p.mode, 1, 0], ['Travel date', fmtDate(p.travelDate), 2, 0],
    ['From', `${p.from.airport}, ${p.from.city}`, 0, 1], ['To', `${p.to.airport}, ${p.to.city}`, 1, 1], ['Flight nanny', p.nannyName, 2, 1]]
    .forEach(([l, v, c, r]) => field(doc, l, v, x0 + c * (cw + 17), 328 + r * 34, cw, 12));
  // usda + qr
  doc.rect(x0, 410, 3, 56).fill(ORANGE);
  text(doc, p.usdaLine ? 'USDA-licensed flight nanny' : 'Accompanied by a Pets on the Runway flight nanny', x0 + 12, 412, { size: 9.5, font: 'Helvetica-Bold', color: '#35506a' });
  if (p.usdaLine) text(doc, `License / credential no.: ${p.usdaLine}`, x0 + 12, 427, { size: 9, color: '#35506a' });
  text(doc, `Issued ${fmtDate(p.issuedAt)} · Pets on the Runway LLC`, x0 + 12, p.usdaLine ? 441 : 427, { size: 9, color: '#35506a' });
  qr(doc, p.verifyUrl, ox + 338, 408, 62);
  text(doc, 'SCAN TO', ox + 270, 427, { size: 7.5, color: MUTED, spacing: 1, width: 62, align: 'right' });
  text(doc, 'VERIFY', ox + 270, 437, { size: 7.5, color: MUTED, spacing: 1, width: 62, align: 'right' });
  // deposit verified stamp
  doc.save().translate(ox + 36 + 70, 496 + 24).rotate(-9).opacity(0.85);
  doc.roundedRect(-70, -24, 140, 48, 10).lineWidth(3).stroke(GREEN);
  text(doc, 'DEPOSIT VERIFIED', -85, -14, { size: 12, font: 'Helvetica-Bold', color: GREEN, spacing: 0.6, width: 170, align: 'center' });
  text(doc, fmtDate(p.depositAt || p.issuedAt), -85, 5, { size: 8, font: 'Helvetica-Bold', color: GREEN, spacing: 0.8, width: 170, align: 'center' });
  doc.restore();
  doc.font('Helvetica').fontSize(7.5).fillColor(MUTED).text(DISCLAIMER, ox + 212, 486, { width: 188, align: 'right', lineGap: 1 });
  // MRZ
  doc.rect(ox, 550, PW, 60).fill('#ffffff'); doc.moveTo(ox, 550).lineTo(ox + PW, 550).lineWidth(0.8).stroke('#c9d6e6');
  const [m1, m2] = buildMrz(p);
  text(doc, m1, x0, 561, { size: 10.5, font: 'Courier', color: '#35506a', spacing: 1.4 });
  text(doc, m2, x0, 579, { size: 10.5, font: 'Courier', color: '#35506a', spacing: 1.4 });
  if (spread) gutter(doc, ox, 46, true);
}

// data: see passportData() in passportService.js
export function renderPassportPdf(data, opts = {}) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      autoFirstPage: false, margin: 0,
      info: { Title: `Pet Traveler Passport ${data.passportNumber}`, Author: 'Pets on the Runway LLC', Subject: `Passport for ${clean(data.petName)}` },
    });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    try {
      cover(doc);
      if (opts.spread) {
        doc.addPage({ size: [PW * 2, H], margin: 0 });
        doc.rect(0, 0, PW * 2, H).fill('#c9d3e0');
        leftPage(doc, 0, data, true);
        rightPage(doc, PW, data, true);
      } else {
        // Single portrait pages read well on phones and print on A5/Letter.
        doc.addPage({ size: [PW, H], margin: 0 });
        rightPage(doc, 0, data, false);
        doc.addPage({ size: [PW, H], margin: 0 });
        leftPage(doc, 0, data, false);
      }
      doc.end();
    } catch (e) { reject(e); }
  });
}

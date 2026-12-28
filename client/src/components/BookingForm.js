'use client';
import { useState } from 'react';
import Link from 'next/link';
import useSubmit from '@/lib/useSubmit';
import { EMAIL_RE, isBlank, phoneOk, todayStr } from '@/lib/validate';
import { Input, TextArea, Select, Honeypot, SubmitBar, Success, FormTop } from './Field';
import PaymentExplainer from './PaymentExplainer';
import {
  STANDBY_DISCLAIMER, PAYMENT_TERMS, AIR_TEXT, GROUND_TEXT, AVAILABILITY_TEXT, STANDBY_TEXT, CONFIRMED_TEXT, EMAIL, CARRIER_PROVIDED, WEIGHT_POLICY,
} from '@/content/copy';

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const newPet = () => ({ name: '', dateOfBirth: '', animalType: '', breed: '', weightLbs: '', photo: '', serviceAnimal: false, sex: '', color: '', microchipNumber: '' });

// Shrink a chosen photo in the browser (max 900px, JPEG) so uploads stay small and fast on mobile.
function shrinkImage(file, max = 900) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

function PetPhoto({ id, value, onChange, error }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { setMsg('Please choose an image file (JPG, PNG or WebP).'); return; }
    setBusy(true); setMsg('');
    try { onChange(await shrinkImage(f)); } catch { setMsg('We could not read that image. Please try another photo.'); }
    setBusy(false);
  };
  return (
    <div className="photo-upload">
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Selected pet" className="photo-upload-preview" />
      ) : (
        <div className="photo-upload-empty" aria-hidden="true">🐾</div>
      )}
      <div>
        <label htmlFor={id} className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
          {busy ? 'Preparing…' : value ? 'Change photo' : 'Add a photo (optional)'}
        </label>
        <input id={id} type="file" accept="image/*" onChange={pick} className="sr-only" />
        {value && <button type="button" className="btn-link danger" style={{ marginLeft: '.75rem' }} onClick={() => onChange('')}>Remove</button>}
        <p className="hint" style={{ margin: '.4rem 0 0' }}>A clear, recent photo of your pet. We shrink it automatically.</p>
        {(msg || error) && <p className="err" role="alert">{msg || error}</p>}
      </div>
    </div>
  );
}
const initial = {
  fullName: '', email: '', phone: '',
  pets: [newPet()],
  length: '', width: '', height: '',
  pickupAirport: '', pickupCity: '', dropoffAirport: '', dropoffCity: '',
  preferredTravelDate: '', dateFlexible: false,
  transportMethod: '', flightOption: '',
  specialInstructions: '',
  ackStandby: false, ackPayment: false,
  website_url: '',
};

function validate(v) {
  const e = {};
  if (isBlank(v.fullName)) e.fullName = 'Enter your full name';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!phoneOk(v.phone)) e.phone = 'Enter a phone number with at least 7 digits';
  if (v.pets.length < 1 || v.pets.length > 10) e.pets = 'Add between 1 and 10 pets';
  v.pets.forEach((p, i) => {
    if (isBlank(p.name)) e[`pet${i}name`] = "Enter the pet's name";
    if (!p.dateOfBirth) e[`pet${i}dob`] = 'Enter the date of birth';
    else if (p.dateOfBirth > todayStr()) e[`pet${i}dob`] = 'Date of birth cannot be in the future';
    if (!p.animalType) e[`pet${i}type`] = 'Choose an animal type';
    if (isBlank(p.breed)) e[`pet${i}breed`] = 'Enter the breed';
    const w = Number(p.weightLbs);
    if (p.weightLbs === '' || !(w >= 0.1 && w <= 300)) e[`pet${i}weight`] = 'Enter a weight between 0.1 and 300 lbs';
    else if (w > 30 && !p.serviceAnimal) e[`pet${i}service`] = 'Pets over 30 lbs can be considered only if they qualify as a service animal';
  });
  const dims = [v.length, v.width, v.height];
  if (dims.some((d) => d !== '')) {
    ['length', 'width', 'height'].forEach((k) => {
      if (!(Number(v[k]) > 0)) e[k] = 'Enter a positive number';
    });
  }
  if (isBlank(v.pickupAirport)) e.pickupAirport = 'Enter the pickup airport';
  if (isBlank(v.pickupCity)) e.pickupCity = 'Enter the pickup city';
  if (isBlank(v.dropoffAirport)) e.dropoffAirport = 'Enter the drop-off airport';
  if (isBlank(v.dropoffCity)) e.dropoffCity = 'Enter the drop-off city';
  if (!v.preferredTravelDate) e.preferredTravelDate = 'Choose your preferred travel date';
  else if (v.preferredTravelDate < todayStr()) e.preferredTravelDate = 'The date cannot be in the past';
  if (!v.transportMethod) e.transportMethod = 'Choose Air or Ground transportation';
  if (v.transportMethod === 'Air' && !v.flightOption) e.flightOption = 'Choose Standby or Confirmed Ticket';
  if (v.transportMethod === 'Air' && !v.ackStandby) e.ackStandby = 'Please confirm that you understand the standby disclaimer';
  if (!v.ackPayment) e.ackPayment = 'Please confirm that you understand the payment terms';
  return e;
}

function build(v) {
  const body = {
    customer: { fullName: v.fullName.trim(), email: v.email.trim(), phone: v.phone.trim() },
    pets: v.pets.map((p) => ({
      name: p.name.trim(), dateOfBirth: p.dateOfBirth, animalType: p.animalType,
      breed: p.breed.trim(), weightLbs: Number(p.weightLbs),
      serviceAnimal: Number(p.weightLbs) > 30 ? !!p.serviceAnimal : false,
      ...(p.sex ? { sex: p.sex } : {}),
      ...(!isBlank(p.color) ? { color: p.color.trim() } : {}),
      ...(!isBlank(p.microchipNumber) ? { microchipNumber: p.microchipNumber.trim() } : {}),
      ...(p.photo ? { photo: p.photo } : {}),
    })),
    pickup: { airport: v.pickupAirport.trim(), city: v.pickupCity.trim() },
    dropoff: { airport: v.dropoffAirport.trim(), city: v.dropoffCity.trim() },
    preferredTravelDate: v.preferredTravelDate,
    dateFlexible: !!v.dateFlexible,
    transportMethod: v.transportMethod,
    acknowledgements: { standbyDisclaimer: !!v.ackStandby, paymentTerms: !!v.ackPayment },
    website_url: v.website_url,
  };
  if (v.length !== '') {
    body.carrier = { length: Number(v.length), width: Number(v.width), height: Number(v.height), unit: 'in' };
  }
  if (v.transportMethod === 'Air') body.flightOption = v.flightOption;
  if (!isBlank(v.specialInstructions)) body.specialInstructions = v.specialInstructions.trim();
  return body;
}

// Map server field errors like "customer.email" / "pets.0.name" onto our field keys.
function mapServerErrors(errs) {
  const out = {};
  Object.entries(errs || {}).forEach(([k, msg]) => {
    let m;
    if ((m = k.match(/^pets\.(\d+)\.(name|dateOfBirth|animalType|breed|weightLbs|photo|serviceAnimal|sex|color|microchipNumber)$/))) {
      const key = { name: 'name', dateOfBirth: 'dob', animalType: 'type', breed: 'breed', weightLbs: 'weight', photo: 'photo', serviceAnimal: 'service', sex: 'sex', color: 'color', microchipNumber: 'chip' }[m[2]];
      out[`pet${m[1]}${key}`] = msg;
    } else if (k.startsWith('customer.')) out[k.split('.')[1]] = msg;
    else if (k === 'pickup.airport') out.pickupAirport = msg;
    else if (k === 'pickup.city') out.pickupCity = msg;
    else if (k === 'dropoff.airport') out.dropoffAirport = msg;
    else if (k === 'dropoff.city') out.dropoffCity = msg;
    else if (k.startsWith('carrier.')) out[k.split('.')[1]] = msg;
    else if (k === 'acknowledgements.standbyDisclaimer') out.ackStandby = msg;
    else if (k === 'acknowledgements.paymentTerms') out.ackPayment = msg;
    else out[k] = msg;
  });
  return out;
}

export default function BookingForm() {
  const [v, setV] = useState(initial);
  const { errors, setErrors, sending, formError, result, submit } = useSubmit({ path: '/bookings', validate, build, mapErrors: mapServerErrors });
  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }));
  const setPet = (i, k) => (val) => setV((s) => ({ ...s, pets: s.pets.map((p, j) => (j === i ? { ...p, [k]: val } : p)) }));
  const addPet = () => setV((s) => (s.pets.length < 10 ? { ...s, pets: [...s.pets, newPet()] } : s));
  const removePet = (i) => setV((s) => (s.pets.length > 1 ? { ...s, pets: s.pets.filter((_, j) => j !== i) } : s));
  const air = v.transportMethod === 'Air';

  if (result) {
    return (
      <Success title="Booking request received" reference={result.reference}>
        <p>
          Thank you. Please keep your booking reference. {result.confirmationEmail === true
            ? 'A confirmation email is on its way to the address you gave us (check your spam folder if it does not arrive). '
            : 'Please save your reference number. We will email you your quote. '}
          Our team will review your request and send you a quote and payment instructions before your booking is finalized.
          Remember: the $250 nonrefundable deposit confirms your booking; the balance is paid to the flight nanny at the destination.
        </p>
        <p>Questions? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        <Link href="/" className="btn btn-outline">Back to home</Link>
      </Success>
    );
  }

  const onSubmit = async (e) => {
    // map server errors after submit
    await submit(e, v);
  };
  // translate server-side field errors to local keys when they arrive
  const err = (k) => errors[k];

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-label="Transportation booking request">
      <FormTop formError={formError} path="/bookings" />
      <Honeypot value={v.website_url} onChange={set('website_url')} />

      <fieldset className="fieldset">
        <legend>Your details</legend>
        <Input id="fullName" label="Full name" required value={v.fullName} onChange={set('fullName')} error={err('fullName')} autoComplete="name" />
        <div className="row c2">
          <Input id="email" type="email" label="Email" required value={v.email} onChange={set('email')} error={err('email')} autoComplete="email" />
          <Input id="phone" type="tel" label="Phone" required value={v.phone} onChange={set('phone')} error={err('phone')} autoComplete="tel" />
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Your pets ({v.pets.length} of up to 10)</legend>
        <p className="policy-note"><strong>Weight policy:</strong> we accept pets weighing 30 lbs and under; pets over 30 lbs only if they qualify as a service animal. <a href="#travel-carrier">See the full carrier and weight policy</a>.</p>
        {err('pets') && <p className="err" role="alert">{err('pets')}</p>}
        {v.pets.map((p, i) => (
          <div className="pet-card" key={i}>
            <div className="pet-head">
              <h3>Pet {i + 1}</h3>
              {v.pets.length > 1 && (
                <button type="button" className="btn-link danger" onClick={() => removePet(i)} aria-label={`Remove pet ${i + 1}`}>Remove</button>
              )}
            </div>
            <div className="row c2">
              <Input id={`pet${i}name`} label="Pet name" required value={p.name} onChange={setPet(i, 'name')} error={err(`pet${i}name`)} />
              <Input id={`pet${i}dob`} type="date" label="Date of birth" required max={todayStr()} value={p.dateOfBirth} onChange={setPet(i, 'dateOfBirth')} error={err(`pet${i}dob`)} />
            </div>
            <div className="row c3">
              <Select id={`pet${i}type`} label="Animal type" required placeholder="Select…" options={['Dog', 'Cat', 'Other']} value={p.animalType} onChange={setPet(i, 'animalType')} error={err(`pet${i}type`)} />
              <Input id={`pet${i}breed`} label="Breed" required hint={p.animalType === 'Other' ? 'Tell us the type of animal and breed' : undefined} value={p.breed} onChange={setPet(i, 'breed')} error={err(`pet${i}breed`)} />
              <Input id={`pet${i}weight`} type="number" inputMode="decimal" step="0.1" min="0.1" max="300" label="Weight (lbs)" required hint="30 lbs and under. Over 30 lbs only for service animals." value={p.weightLbs} onChange={setPet(i, 'weightLbs')} error={err(`pet${i}weight`)} />
            </div>
            <div className="row c3">
              <Select id={`pet${i}sex`} label="Sex (optional)" placeholder="Select…" options={['Male', 'Female', 'Unknown']} value={p.sex} onChange={setPet(i, 'sex')} error={err(`pet${i}sex`)} />
              <Input id={`pet${i}color`} label="Color (optional)" value={p.color} onChange={setPet(i, 'color')} error={err(`pet${i}color`)} />
              <Input id={`pet${i}chip`} label="Microchip number (optional)" hint="If your pet is microchipped" value={p.microchipNumber} onChange={setPet(i, 'microchipNumber')} error={err(`pet${i}chip`)} />
            </div>
            {Number(p.weightLbs) > 30 && (
              <div className="weight-warn" role="note">
                <p style={{ margin: '0 0 .5rem' }}><strong>This pet is over 30 lbs.</strong> {WEIGHT_POLICY}</p>
                <label className={`check${err(`pet${i}service`) ? ' has-error' : ''}`}>
                  <input id={`pet${i}service`} type="checkbox" checked={!!p.serviceAnimal} onChange={(e) => setPet(i, 'serviceAnimal')(e.target.checked)} aria-invalid={err(`pet${i}service`) ? 'true' : undefined} />
                  <span>This pet is a service animal <span className="req" aria-hidden="true">*</span></span>
                </label>
                {err(`pet${i}service`) && <p className="err" role="alert">{err(`pet${i}service`)}</p>}
              </div>
            )}
            <PetPhoto id={`pet${i}photo`} value={p.photo} onChange={setPet(i, 'photo')} error={err(`pet${i}photo`)} />
          </div>
        ))}
        {v.pets.length < 10 ? (
          <button type="button" className="btn btn-outline btn-sm" onClick={addPet}>+ Add another pet</button>
        ) : (
          <p className="hint">You have reached the maximum of 10 pets per request.</p>
        )}
      </fieldset>

      <fieldset className="fieldset" id="travel-carrier">
        <legend>Travel carrier</legend>
        <div className="policy-panel" role="note">
          <p><strong>Travel Carrier Provided:</strong> {CARRIER_PROVIDED}</p>
          <p><strong>Pet Weight Policy:</strong> {WEIGHT_POLICY}</p>
        </div>
        <p className="hint"><strong>Carrier dimensions (optional).</strong> Only if your pet already has its own carrier. Measurements in inches.</p>
        <div className="row c3">
          <Input id="length" type="number" step="0.1" min="0" label="Length (in)" value={v.length} onChange={set('length')} error={err('length')} />
          <Input id="width" type="number" step="0.1" min="0" label="Width (in)" value={v.width} onChange={set('width')} error={err('width')} />
          <Input id="height" type="number" step="0.1" min="0" label="Height (in)" value={v.height} onChange={set('height')} error={err('height')} />
        </div>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Route and date</legend>
        <h3>Pickup</h3>
        <div className="row c2">
          <Input id="pickupAirport" label="Pickup airport" required hint="Code or name, for example LAX" value={v.pickupAirport} onChange={set('pickupAirport')} error={err('pickupAirport')} />
          <Input id="pickupCity" label="Pickup city" required value={v.pickupCity} onChange={set('pickupCity')} error={err('pickupCity')} />
        </div>
        <h3>Drop-off</h3>
        <div className="row c2">
          <Input id="dropoffAirport" label="Drop-off airport" required hint="Code or name, for example JFK" value={v.dropoffAirport} onChange={set('dropoffAirport')} error={err('dropoffAirport')} />
          <Input id="dropoffCity" label="Drop-off city" required value={v.dropoffCity} onChange={set('dropoffCity')} error={err('dropoffCity')} />
        </div>
        <Input id="preferredTravelDate" type="date" label="Preferred travel date" required min={todayStr()} value={v.preferredTravelDate} onChange={set('preferredTravelDate')} error={err('preferredTravelDate')} />
        <label className="check">
          <input type="checkbox" checked={v.dateFlexible} onChange={(e) => set('dateFlexible')(e.target.checked)} />
          <span>My travel date is flexible</span>
        </label>
      </fieldset>

      <fieldset className="fieldset" aria-describedby="transport-note">
        <legend>Transportation method</legend>
        <p id="transport-note" className="hint">{AVAILABILITY_TEXT}</p>
        <div className="radio-group" role="radiogroup" aria-label="Transportation method">
          <label className="radio-card">
            <input type="radio" name="transportMethod" value="Air" checked={v.transportMethod === 'Air'} onChange={() => setV((s) => ({ ...s, transportMethod: 'Air' }))} aria-invalid={err('transportMethod') ? 'true' : undefined} />
            <span><strong>Air</strong><br />{AIR_TEXT}</span>
          </label>
          <label className="radio-card">
            <input type="radio" name="transportMethod" value="Ground" checked={v.transportMethod === 'Ground'} onChange={() => setV((s) => ({ ...s, transportMethod: 'Ground', flightOption: '' }))} />
            <span><strong>Ground</strong><br />{GROUND_TEXT}</span>
          </label>
        </div>
        {err('transportMethod') && <p className="err" role="alert">{err('transportMethod')}</p>}

        {v.transportMethod === 'Ground' && (
          <div className="info-panel" role="note">
            <strong>How ground transportation works</strong>
            <ul>
              <li>Your pet travels by vehicle with an assigned pet transportation driver, door to door or to an agreed meeting point.</li>
              <li><strong>Ground transportation is quoted separately.</strong> The price depends on the distance, route and dates, so we will email you a dedicated ground quote after reviewing your request.</li>
              <li>The same $250 nonrefundable deposit confirms your booking once you accept the quote. No payment is taken on this website.</li>
            </ul>
          </div>
        )}

        {air && (
          <div style={{ marginTop: '1.25rem' }}>
            <p className="lab"><strong>Flight option</strong> <span className="req" aria-hidden="true">*</span></p>
            <div className="radio-group" role="radiogroup" aria-label="Flight option">
              <label className="radio-card">
                <input type="radio" name="flightOption" value="Standby" checked={v.flightOption === 'Standby'} onChange={() => set('flightOption')('Standby')} aria-invalid={err('flightOption') ? 'true' : undefined} />
                <span><strong>Standby</strong><br />{cap(STANDBY_TEXT.replace('Standby: ', ''))}</span>
              </label>
              <label className="radio-card">
                <input type="radio" name="flightOption" value="Confirmed Ticket" checked={v.flightOption === 'Confirmed Ticket'} onChange={() => set('flightOption')('Confirmed Ticket')} />
                <span><strong>Confirmed Ticket</strong><br />{cap(CONFIRMED_TEXT.replace('Confirmed Ticket: ', ''))}</span>
              </label>
            </div>
            {err('flightOption') && <p className="err" role="alert">{err('flightOption')}</p>}
          </div>
        )}
      </fieldset>

      <fieldset className="fieldset">
        <legend>Anything else?</legend>
        <TextArea id="specialInstructions" label="Special instructions (optional)" hint="Feeding, medication, temperament, handover details…" value={v.specialInstructions} onChange={set('specialInstructions')} error={err('specialInstructions')} />
      </fieldset>

      <PaymentExplainer />

      <fieldset className="fieldset">
        <legend>Please confirm</legend>
        <label className={`check${err('ackStandby') ? ' has-error' : ''}`}>
          <input type="checkbox" checked={v.ackStandby} onChange={(e) => set('ackStandby')(e.target.checked)} aria-invalid={err('ackStandby') ? 'true' : undefined} />
          <span>{STANDBY_DISCLAIMER}{!air && <em> (Required for Air transportation.)</em>}</span>
        </label>
        {err('ackStandby') && <p className="err" role="alert">{err('ackStandby')}</p>}
        <label className={`check${err('ackPayment') ? ' has-error' : ''}`}>
          <input type="checkbox" checked={v.ackPayment} onChange={(e) => set('ackPayment')(e.target.checked)} aria-invalid={err('ackPayment') ? 'true' : undefined} />
          <span>{PAYMENT_TERMS}</span>
        </label>
        {err('ackPayment') && <p className="err" role="alert">{err('ackPayment')}</p>}
      </fieldset>

      <SubmitBar sending={sending} formError={formError} label="Submit booking request" />
    </form>
  );
}

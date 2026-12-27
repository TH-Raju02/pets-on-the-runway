'use client';
import { useState } from 'react';
import useSubmit from '@/lib/useSubmit';
import { EMAIL_RE, isBlank, phoneOk } from '@/lib/validate';
import { Input, TextArea, Honeypot, SubmitBar, Success, FormTop } from './Field';

const req = {
  homeAirport: 'Enter your home airport',
  travelAvailability: 'Tell us about your travel availability',
  airlineTravelExperience: 'Tell us about your airline travel experience',
  petHandlingExperience: 'Tell us about your pet-handling experience',
  qualificationsOrReferences: 'Share your qualifications or references',
};
const validate = (v) => {
  const e = {};
  if (isBlank(v.fullName)) e.fullName = 'Enter your full name';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!phoneOk(v.phone)) e.phone = 'Enter a phone number with at least 7 digits';
  Object.keys(req).forEach((k) => { if (isBlank(v[k])) e[k] = req[k]; });
  return e;
};
const build = (v) => {
  const b = { website_url: v.website_url };
  ['fullName', 'email', 'phone', 'homeAirport', 'travelAvailability', 'airlineTravelExperience', 'petHandlingExperience', 'qualificationsOrReferences'].forEach((k) => { b[k] = v[k].trim(); });
  if (!isBlank(v.notes)) b.notes = v.notes.trim();
  return b;
};

export default function NannyForm() {
  const [v, setV] = useState({
    fullName: '', email: '', phone: '', homeAirport: '', travelAvailability: '', airlineTravelExperience: '',
    petHandlingExperience: '', qualificationsOrReferences: '', notes: '', website_url: '',
  });
  const s = useSubmit({ path: '/nannies', validate, build });
  const set = (k) => (val) => setV((x) => ({ ...x, [k]: val }));
  if (s.result) {
    return (
      <Success title="Application received" reference={s.result.reference}>
        <p>Thank you for applying. We review applications, travel experience, availability and qualifications, and will contact you by email.</p>
      </Success>
    );
  }
  const e = s.errors;
  return (
    <form className="form" onSubmit={(ev) => s.submit(ev, v)} noValidate aria-label="Flight nanny application">
      <FormTop formError={s.formError} path="/nannies" />
      <Honeypot value={v.website_url} onChange={set('website_url')} />
      <fieldset className="fieldset">
        <legend>About you</legend>
        <Input id="fullName" label="Full name" required value={v.fullName} onChange={set('fullName')} error={e.fullName} autoComplete="name" />
        <div className="row c2">
          <Input id="email" type="email" label="Email" required value={v.email} onChange={set('email')} error={e.email} autoComplete="email" />
          <Input id="phone" type="tel" label="Phone" required value={v.phone} onChange={set('phone')} error={e.phone} autoComplete="tel" />
        </div>
        <Input id="homeAirport" label="Home airport" required hint="Code or name, for example ATL" value={v.homeAirport} onChange={set('homeAirport')} error={e.homeAirport} />
      </fieldset>
      <fieldset className="fieldset">
        <legend>Experience and availability</legend>
        <TextArea id="travelAvailability" label="Travel availability" required hint="Days, seasons or notice you need" value={v.travelAvailability} onChange={set('travelAvailability')} error={e.travelAvailability} />
        <TextArea id="airlineTravelExperience" label="Airline travel experience" required value={v.airlineTravelExperience} onChange={set('airlineTravelExperience')} error={e.airlineTravelExperience} />
        <TextArea id="petHandlingExperience" label="Pet-handling experience" required value={v.petHandlingExperience} onChange={set('petHandlingExperience')} error={e.petHandlingExperience} />
        <TextArea id="qualificationsOrReferences" label="Qualifications or references" required value={v.qualificationsOrReferences} onChange={set('qualificationsOrReferences')} error={e.qualificationsOrReferences} />
        <TextArea id="notes" label="Anything else? (optional)" value={v.notes} onChange={set('notes')} error={e.notes} />
      </fieldset>
      <SubmitBar sending={s.sending} formError={s.formError} label="Submit application" />
    </form>
  );
}

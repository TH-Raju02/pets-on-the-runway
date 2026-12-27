'use client';
import { useState } from 'react';
import Link from 'next/link';
import useSubmit from '@/lib/useSubmit';
import { EMAIL_RE, isBlank, phoneOk } from '@/lib/validate';
import { Input, TextArea, Select, Honeypot, SubmitBar, Success, FormTop } from './Field';

const FREQ = ['Weekly', 'Every two weeks', 'Monthly', 'Every few months', 'Occasionally'];
const TYPES = ['Dog', 'Cat', 'Other'];

const validate = (v) => {
  const e = {};
  if (isBlank(v.businessName)) e.businessName = 'Enter your business name';
  if (isBlank(v.contactName)) e.contactName = 'Enter a contact name';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!phoneOk(v.phone)) e.phone = 'Enter a phone number with at least 7 digits';
  if (v.animalTypes.length < 1) e.animalTypes = 'Choose at least one animal type';
  if (isBlank(v.averageTransportVolume)) e.averageTransportVolume = 'Tell us your average transport volume';
  if (isBlank(v.pickupLocations)) e.pickupLocations = 'Tell us your usual pickup locations';
  if (!v.transportFrequency) e.transportFrequency = 'Choose how often you need transport';
  return e;
};
const build = (v) => {
  const b = {
    businessName: v.businessName.trim(), contactName: v.contactName.trim(), email: v.email.trim(), phone: v.phone.trim(),
    animalTypes: v.animalTypes, averageTransportVolume: v.averageTransportVolume.trim(),
    pickupLocations: v.pickupLocations.trim(), transportFrequency: v.transportFrequency, website_url: v.website_url,
  };
  if (!isBlank(v.websiteOrSocial)) b.websiteOrSocial = v.websiteOrSocial.trim();
  if (!isBlank(v.notes)) b.notes = v.notes.trim();
  return b;
};

export default function BreederForm() {
  const [v, setV] = useState({
    businessName: '', contactName: '', email: '', phone: '', websiteOrSocial: '', animalTypes: [],
    averageTransportVolume: '', pickupLocations: '', transportFrequency: '', notes: '', website_url: '',
  });
  const s = useSubmit({ path: '/breeders', validate, build });
  const set = (k) => (val) => setV((x) => ({ ...x, [k]: val }));
  const toggle = (t) => setV((x) => ({ ...x, animalTypes: x.animalTypes.includes(t) ? x.animalTypes.filter((y) => y !== t) : [...x.animalTypes, t] }));
  if (s.result) {
    return (
      <Success title="Application received" reference={s.result.reference}>
        <p>Thank you. We will review your application and contact you by email.</p>
        <Link href="/book-transportation" className="btn btn-outline">Submit a transportation request</Link>
      </Success>
    );
  }
  const e = s.errors;
  return (
    <form className="form" onSubmit={(ev) => s.submit(ev, v)} noValidate aria-label="Breeder application">
      <FormTop formError={s.formError} path="/breeders" />
      <Honeypot value={v.website_url} onChange={set('website_url')} />
      <fieldset className="fieldset">
        <legend>Business and contact</legend>
        <div className="row c2">
          <Input id="businessName" label="Business name" required value={v.businessName} onChange={set('businessName')} error={e.businessName} />
          <Input id="contactName" label="Contact name" required value={v.contactName} onChange={set('contactName')} error={e.contactName} autoComplete="name" />
          <Input id="email" type="email" label="Email" required value={v.email} onChange={set('email')} error={e.email} autoComplete="email" />
          <Input id="phone" type="tel" label="Phone" required value={v.phone} onChange={set('phone')} error={e.phone} autoComplete="tel" />
        </div>
        <Input id="websiteOrSocial" label="Website or social media (optional)" value={v.websiteOrSocial} onChange={set('websiteOrSocial')} error={e.websiteOrSocial} />
      </fieldset>
      <fieldset className="fieldset">
        <legend>Your transport needs</legend>
        <div className="field">
          <span className="lab" id="types-l">Animal types <span className="req" aria-hidden="true">*</span></span>
          <div role="group" aria-labelledby="types-l">
            {TYPES.map((t) => (
              <label className="check" key={t}>
                <input type="checkbox" checked={v.animalTypes.includes(t)} onChange={() => toggle(t)} />
                <span>{t}</span>
              </label>
            ))}
          </div>
          {e.animalTypes && <span className="err" role="alert">{e.animalTypes}</span>}
        </div>
        <div className="row c2">
          <Input id="averageTransportVolume" label="Average transport volume" required hint="For example: 4 pets per month" value={v.averageTransportVolume} onChange={set('averageTransportVolume')} error={e.averageTransportVolume} />
          <Select id="transportFrequency" label="Transport frequency" required placeholder="Select…" options={FREQ} value={v.transportFrequency} onChange={set('transportFrequency')} error={e.transportFrequency} />
        </div>
        <TextArea id="pickupLocations" label="Pickup locations" required hint="Cities or airports you usually ship from" value={v.pickupLocations} onChange={set('pickupLocations')} error={e.pickupLocations} />
        <TextArea id="notes" label="Anything else we should know? (optional)" value={v.notes} onChange={set('notes')} error={e.notes} />
      </fieldset>
      <SubmitBar sending={s.sending} formError={s.formError} label="Submit application" />
    </form>
  );
}

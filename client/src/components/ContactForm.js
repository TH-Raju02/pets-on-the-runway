'use client';
import { useState } from 'react';
import useSubmit from '@/lib/useSubmit';
import { EMAIL_RE, isBlank } from '@/lib/validate';
import { Input, TextArea, Honeypot, SubmitBar, Success, FormTop } from './Field';

const validate = (v) => {
  const e = {};
  if (isBlank(v.name)) e.name = 'Enter your name';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (isBlank(v.message)) e.message = 'Enter your message';
  return e;
};
const build = (v) => ({ name: v.name.trim(), email: v.email.trim(), message: v.message.trim(), website_url: v.website_url });

export default function ContactForm() {
  const [v, setV] = useState({ name: '', email: '', message: '', website_url: '' });
  const s = useSubmit({ path: '/contact', validate, build });
  const set = (k) => (val) => setV((x) => ({ ...x, [k]: val }));
  if (s.result) return <Success title="Message sent"><p>Thank you for getting in touch. We will reply by email as soon as we can.</p></Success>;
  return (
    <form className="form" onSubmit={(e) => s.submit(e, v)} noValidate aria-label="Contact form">
      <FormTop formError={s.formError} path="/contact" />
      <Honeypot value={v.website_url} onChange={set('website_url')} />
      <Input id="name" label="Your name" required value={v.name} onChange={set('name')} error={s.errors.name} autoComplete="name" />
      <Input id="email" type="email" label="Email" required value={v.email} onChange={set('email')} error={s.errors.email} autoComplete="email" />
      <TextArea id="message" label="Message" required rows={6} value={v.message} onChange={set('message')} error={s.errors.message} />
      <SubmitBar sending={s.sending} formError={s.formError} label="Send message" />
    </form>
  );
}

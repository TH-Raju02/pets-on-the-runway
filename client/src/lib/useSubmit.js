'use client';
import { useState, useRef } from 'react';
import { postJson } from './api';

export const LAST_REF_KEY = 'por:lastReference';

function focusFirstInvalid() {
  // wait for React to render the errors
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = document.querySelector('[aria-invalid="true"]');
    if (el) {
      el.scrollIntoView({ block: 'center' });
      el.focus({ preventScroll: true });
    } else {
      const top = document.getElementById('form-alert');
      if (top) top.scrollIntoView({ block: 'center' });
    }
  }));
}

// Shared submit logic: validate -> post -> success/error state.
export default function useSubmit({ path, validate, build, mapErrors }) {
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [result, setResult] = useState(null);
  const lock = useRef(false);

  async function submit(e, values) {
    e.preventDefault();
    if (lock.current) return;
    setFormError('');
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setFormError('Please fix the highlighted fields and try again.');
      focusFirstInvalid();
      return;
    }
    lock.current = true;
    setSending(true);
    const r = await postJson(path, build(values));
    lock.current = false;
    setSending(false);
    if (r.ok) {
      setResult(r.data);
      if (typeof window !== 'undefined') {
        try {
          if (r.data.reference) {
            sessionStorage.setItem(LAST_REF_KEY, JSON.stringify({ reference: r.data.reference, path, at: Date.now() }));
          }
        } catch {}
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else {
      const fe = r.fieldErrors && Object.keys(r.fieldErrors).length ? r.fieldErrors : null;
      if (fe) {
        setErrors(mapErrors ? mapErrors(fe) : fe);
        setFormError('Please fix the highlighted fields and try again.' + (r.message ? ` (${r.message})` : ''));
        focusFirstInvalid();
      } else {
        setFormError(r.message);
        focusFirstInvalid();
      }
    }
  }
  return { errors, setErrors, sending, formError, result, submit };
}

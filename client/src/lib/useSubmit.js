'use client';
import { useState, useRef } from 'react';
import { postJson } from './api';

// Shared submit logic: validate -> post -> success/error state.
export default function useSubmit({ path, validate, build }) {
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
      requestAnimationFrame(() => {
        const el = document.querySelector('[aria-invalid="true"]');
        if (el) el.focus();
      });
      return;
    }
    lock.current = true;
    setSending(true);
    const r = await postJson(path, build(values));
    lock.current = false;
    setSending(false);
    if (r.ok) {
      setResult(r.data);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (r.fieldErrors && Object.keys(r.fieldErrors).length) setErrors(r.fieldErrors);
      setFormError(r.message);
    }
  }
  return { errors, setErrors, sending, formError, result, submit };
}

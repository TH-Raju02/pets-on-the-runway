'use client';
import { useEffect, useRef, useState } from 'react';
import { LAST_REF_KEY } from '@/lib/useSubmit';

export function Field({ id, label, required, hint, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && <span className="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="err" id={`${id}-err`} role="alert">{error}</span>}
    </div>
  );
}

export function Input({ id, label, required, hint, error, value, onChange, type = 'text', ...rest }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({ id, label, required, hint, error, value, onChange, rows = 4, ...rest }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        name={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        {...rest}
      />
    </Field>
  );
}

export function Select({ id, label, required, hint, error, value, onChange, options, placeholder }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;
  return (
    <Field id={id} label={label} required={required} hint={hint} error={error}>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </Field>
  );
}

export function Honeypot({ value, onChange }) {
  return (
    <div className="hp" aria-hidden="true">
      <label htmlFor="website_url">Leave this field empty</label>
      <input
        type="text"
        id="website_url"
        name="website_url"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function FormTop({ formError, path }) {
  const [last, setLast] = useState(null);
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(LAST_REF_KEY) || 'null');
      if (d && d.reference && d.path === path) setLast(d.reference);
    } catch {}
  }, [path]);
  return (
    <>
      {last && !formError && (
        <p className="info-panel" role="status" style={{ marginTop: 0 }}>Your last request reference: <strong>{last}</strong></p>
      )}
      {formError && <p className="alert" id="form-alert" role="alert" style={{ marginBottom: '1rem' }}>{formError}</p>}
    </>
  );
}

export function SubmitBar({ sending, formError, label }) {
  return (
    <div>
      {formError && <p className="alert" role="alert">{formError}</p>}
      <button type="submit" className="btn btn-primary" disabled={sending} style={{ marginTop: '1rem' }}>
        {sending ? 'Sending…' : label}
      </button>
      {sending && (
        <div className="sending-overlay" role="alert" aria-live="assertive">
          <div className="sending-box">
            <span className="spinner" aria-hidden="true" />
            <p><strong>Sending your request...</strong></p>
            <p>The first request can take up to a minute while our server wakes up. Please do not close this page.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function Success({ title, reference, children }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.focus({ preventScroll: true }); }, []);
  return (
    <div className="success-box" role="status" tabIndex={-1} ref={ref}>
      <h2>{title}</h2>
      {reference && (
        <>
          <p>Your reference number is:</p>
          <p className="ref">{reference}</p>
          <p>Please keep it. Quote it if you contact us about this request.</p>
        </>
      )}
      {children}
    </div>
  );
}

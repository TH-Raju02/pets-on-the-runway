import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Loading, ErrorBox, useFetch, useUnsavedWarning } from '../../components.jsx';

const FIELDS = [
  { k: 'email', label: 'Email', type: 'email', required: true, auto: 'email' },
  { k: 'phone', label: 'Phone', type: 'tel', auto: 'tel' },
  { k: 'address', label: 'Address', type: 'text', auto: 'street-address' },
  { k: 'hours', label: 'Business hours', type: 'text', hint: 'For example: Mon to Fri, 9am to 5pm' },
];

export default function ContactContent() {
  const { data, loading, error, reload } = useFetch(() => api('/admin/content/contact'), []);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (data) {
      const v = { email: data.email || '', phone: data.phone || '', address: data.address || '', hours: data.hours || '' };
      setForm(v);
      setSaved(v);
    }
  }, [data]);

  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!form) return null;

  async function save(e) {
    e.preventDefault();
    setBusy(true); setMsg(null); setErrors({});
    try {
      const res = await api('/admin/content/contact', { method: 'PUT', body: form });
      const v = { email: res?.email ?? form.email, phone: res?.phone ?? form.phone, address: res?.address ?? form.address, hours: res?.hours ?? form.hours };
      setForm(v); setSaved(v);
      setMsg({ ok: true, text: 'Contact details saved. The website now shows them.' });
    } catch (err) {
      setErrors(err.errors || {});
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Contact details</h1>
      <p className="muted lead">These appear on the Contact page and in the website footer.</p>
      <form className="panel form-narrow" onSubmit={save} noValidate>
        {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</div>}
        {FIELDS.map((f) => (
          <div className="form-row" key={f.k}>
            <label htmlFor={`c-${f.k}`}>{f.label}{f.required && <span aria-hidden="true"> *</span>}</label>
            <input
              id={`c-${f.k}`} type={f.type} value={form[f.k]} maxLength={300} required={f.required} autoComplete={f.auto}
              aria-invalid={!!errors[f.k]} aria-describedby={errors[f.k] ? `c-${f.k}-err` : f.hint ? `c-${f.k}-hint` : undefined}
              onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
            />
            {f.hint && !errors[f.k] && <small id={`c-${f.k}-hint`} className="muted">{f.hint}</small>}
            {errors[f.k] && <small id={`c-${f.k}-err`} className="field-err">{errors[f.k]}</small>}
          </div>
        ))}
        <div className="form-actions">
          <button className="btn primary" disabled={busy || !dirty}>{busy ? 'Saving…' : 'Save'}</button>
          {dirty && <span className="muted">Unsaved changes</span>}
        </div>
      </form>
    </>
  );
}

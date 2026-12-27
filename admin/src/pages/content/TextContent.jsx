import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { fmtDateTime } from '../../constants.js';
import { Loading, ErrorBox, useFetch, useUnsavedWarning } from '../../components.jsx';

const MAX_TITLE = 150;
const MAX_BODY = 40000;

export default function TextContent({ contentKey, heading }) {
  const { data, loading, error, reload } = useFetch(() => api(`/admin/content/${contentKey}`), [contentKey]);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (data) {
      const v = { title: data.title || '', body: data.body || '' };
      setForm(v); setSaved(v); setUpdatedAt(data.updatedAt || null); setMsg(null); setErrors({});
    }
  }, [data]);

  const dirty = !!form && (form.title !== saved.title || form.body !== saved.body);
  useUnsavedWarning(dirty);

  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!form) return null;

  const over = form.body.length > MAX_BODY || form.title.length > MAX_TITLE;

  async function save(e) {
    e.preventDefault();
    setBusy(true); setMsg(null); setErrors({});
    try {
      const res = await api(`/admin/content/${contentKey}`, { method: 'PUT', body: form });
      setSaved({ ...form });
      if (res?.updatedAt) setUpdatedAt(res.updatedAt);
      setMsg({ ok: true, text: `${heading} saved. The website now shows this version.` });
    } catch (err) {
      setErrors(err.errors || {});
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>{heading}</h1>
      <p className="muted lead">{updatedAt ? `Last saved ${fmtDateTime(updatedAt)}.` : 'Showing the built-in text. Saving creates your own version.'}</p>
      <form className="panel" onSubmit={save} noValidate>
        {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</div>}
        <details className="helper">
          <summary>Formatting help</summary>
          <ul>
            <li>Leave a blank line to start a new paragraph.</li>
            <li>Start a line with <code>## </code> (two hashes and a space) for a heading.</li>
            <li>Start a line with <code>- </code> (dash and a space) for a bullet point.</li>
            <li>Plain text only. HTML is not supported.</li>
          </ul>
        </details>
        <div className="form-row">
          <label htmlFor="t-title">Title</label>
          <input id="t-title" value={form.title} maxLength={MAX_TITLE + 50} aria-invalid={!!errors.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <small className={form.title.length > MAX_TITLE ? 'field-err' : 'muted'}>{form.title.length} / {MAX_TITLE}</small>
          {errors.title && <small className="field-err">{errors.title}</small>}
        </div>
        <div className="form-row">
          <label htmlFor="t-body">Text</label>
          <textarea id="t-body" className="big-text" rows="22" value={form.body} aria-invalid={!!errors.body} aria-describedby="t-count" onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <small id="t-count" className={form.body.length > MAX_BODY ? 'field-err' : 'muted'}>{form.body.length.toLocaleString()} / {MAX_BODY.toLocaleString()} characters</small>
          {errors.body && <small className="field-err">{errors.body}</small>}
        </div>
        <div className="form-actions">
          <button className="btn primary" disabled={busy || !dirty || over}>{busy ? 'Saving…' : 'Save'}</button>
          {dirty && <span className="muted">Unsaved changes</span>}
        </div>
      </form>
    </>
  );
}

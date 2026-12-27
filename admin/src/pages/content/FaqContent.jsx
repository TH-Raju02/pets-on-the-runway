import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Loading, ErrorBox, Empty, useFetch, useUnsavedWarning } from '../../components.jsx';

const listOf = (d) => (Array.isArray(d) ? d : d?.items || d?.faqs || []);
const idOf = (f) => f.id || f._id;

function FaqForm({ initial, onSave, onCancel, saveLabel }) {
  const [f, setF] = useState({ question: initial.question || '', answer: initial.answer || '', published: initial.published !== false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [errors, setErrors] = useState({});
  const dirty = f.question !== (initial.question || '') || f.answer !== (initial.answer || '') || f.published !== (initial.published !== false);
  const uid = idOf(initial) || 'new';
  useUnsavedWarning(dirty);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(null); setErrors({});
    try { await onSave(f); } catch (x) { setErr(x.message); setErrors(x.errors || {}); setBusy(false); }
  }
  return (
    <form className="inline-form" onSubmit={submit} noValidate>
      {err && <div className="form-error" role="alert">{err}</div>}
      <div className="form-row">
        <label htmlFor={`q-${uid}`}>Question</label>
        <input id={`q-${uid}`} value={f.question} maxLength={300} required aria-invalid={!!errors.question} onChange={(e) => setF({ ...f, question: e.target.value })} />
        {errors.question && <small className="field-err">{errors.question}</small>}
      </div>
      <div className="form-row">
        <label htmlFor={`a-${uid}`}>Answer</label>
        <textarea id={`a-${uid}`} rows="5" value={f.answer} maxLength={3000} required aria-invalid={!!errors.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} />
        <small className="muted">{f.answer.length} / 3000</small>
        {errors.answer && <small className="field-err">{errors.answer}</small>}
      </div>
      <label className="check"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Published on the website</label>
      <div className="form-actions">
        <button className="btn primary" disabled={busy || !f.question.trim() || !f.answer.trim()}>{busy ? 'Saving…' : saveLabel}</button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

export default function FaqContent() {
  const { data, loading, error, reload } = useFetch(() => api('/admin/faqs'), []);
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // id, 'new' or null
  const [msg, setMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { if (data) setItems(listOf(data)); }, [data]);

  const fail = (e) => setMsg({ ok: false, text: e.message });

  async function add(f) {
    const created = await api('/admin/faqs', { method: 'POST', body: { ...f, order: items.length } });
    setItems((list) => [...list, created]);
    setEditing(null);
    setMsg({ ok: true, text: 'Question added.' });
  }
  async function update(item, f) {
    const updated = await api(`/admin/faqs/${idOf(item)}`, { method: 'PATCH', body: f });
    setItems((list) => list.map((x) => (idOf(x) === idOf(item) ? { ...x, ...f, ...updated } : x)));
    setEditing(null);
    setMsg({ ok: true, text: 'Question saved.' });
  }
  async function togglePub(item) {
    setBusyId(idOf(item)); setMsg(null);
    try {
      const updated = await api(`/admin/faqs/${idOf(item)}`, { method: 'PATCH', body: { published: !item.published } });
      setItems((list) => list.map((x) => (idOf(x) === idOf(item) ? { ...x, published: !item.published, ...updated } : x)));
    } catch (e) { fail(e); }
    setBusyId(null);
  }
  async function remove(item) {
    if (!window.confirm(`Delete this question?\n\n${item.question}`)) return;
    setBusyId(idOf(item)); setMsg(null);
    try {
      await api(`/admin/faqs/${idOf(item)}`, { method: 'DELETE' });
      setItems((list) => list.filter((x) => idOf(x) !== idOf(item)));
      setMsg({ ok: true, text: 'Question deleted.' });
    } catch (e) { fail(e); }
    setBusyId(null);
  }
  async function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = items;
    setItems(next); setMsg(null);
    try {
      await api('/admin/faqs/reorder', { method: 'POST', body: { ids: next.map(idOf) } });
    } catch (e) { setItems(prev); fail(e); }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>FAQ</h1>
          <p className="muted lead">Questions shown on the website, in this order. Unpublished questions are hidden.</p>
        </div>
        {editing !== 'new' && <button className="btn primary" onClick={() => { setEditing('new'); setMsg(null); }}>Add question</button>}
      </div>
      {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</div>}
      {editing === 'new' && (
        <section className="panel"><h2>New question</h2><FaqForm initial={{}} saveLabel="Add question" onSave={add} onCancel={() => setEditing(null)} /></section>
      )}
      {loading ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : items.length === 0 ? (
        <Empty>No questions yet. Use "Add question" to create the first one.</Empty>
      ) : (
        <ol className="faq-list">
          {items.map((f, i) => (
            <li key={idOf(f)} className={`panel faq-item ${f.published ? '' : 'unpub'}`}>
              {editing === idOf(f) ? (
                <FaqForm initial={f} saveLabel="Save" onSave={(v) => update(f, v)} onCancel={() => setEditing(null)} />
              ) : (
                <>
                  <div className="faq-head">
                    <strong>{f.question}</strong>
                    <span className={`chip ${f.published ? 'pub' : 'draft'}`}>{f.published ? 'Published' : 'Hidden'}</span>
                  </div>
                  <p className="pre faq-answer">{f.answer}</p>
                  <div className="row-actions">
                    <button className="btn small" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move up: ${f.question}`}>Move up</button>
                    <button className="btn small" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move down: ${f.question}`}>Move down</button>
                    <button className="btn small" onClick={() => togglePub(f)} disabled={busyId === idOf(f)}>{f.published ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn small" onClick={() => { setEditing(idOf(f)); setMsg(null); }}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(f)} disabled={busyId === idOf(f)}>Delete</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

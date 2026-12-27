import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import { Loading, ErrorBox, Empty, ReviewPhoto, useFetch, useUnsavedWarning } from '../../components.jsx';

const listOf = (d) => (Array.isArray(d) ? d : d?.items || d?.reviews || []);
const idOf = (r) => r.id || r._id;
const MAX_BYTES = 600 * 1024;

// Shrink to max 900 px JPEG, lowering quality until it fits the 600 KB server limit.
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Please choose a JPEG, PNG or WebP image.'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      let q = 0.85, out = c.toDataURL('image/jpeg', q);
      while ((out.length - out.indexOf(',') - 1) * 0.75 > MAX_BYTES && q > 0.35) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
      if ((out.length - out.indexOf(',') - 1) * 0.75 > MAX_BYTES) return reject(new Error('That photo is too large even after shrinking. Try a smaller one.'));
      resolve(out);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
    img.src = url;
  });
}

function ReviewForm({ initial, onSave, onCancel }) {
  const isNew = !initial;
  const [f, setF] = useState({ firstName: initial?.firstName || '', petName: initial?.petName || '', text: initial?.text || '', published: initial ? initial.published !== false : true });
  // photo: undefined = unchanged, null = remove, string = new data URL
  const [photo, setPhoto] = useState(undefined);
  const [photoErr, setPhotoErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);
  const uid = initial ? idOf(initial) : 'new';

  const dirty = photo !== undefined || f.firstName !== (initial?.firstName || '') || f.petName !== (initial?.petName || '') || f.text !== (initial?.text || '') || f.published !== (initial ? initial.published !== false : true);
  useUnsavedWarning(dirty);

  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoErr('');
    try { setPhoto(await shrinkImage(file)); } catch (x) { setPhotoErr(x.message); }
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(null); setErrors({});
    const body = { ...f, firstName: f.firstName.trim(), petName: f.petName.trim(), text: f.text.trim() };
    if (photo !== undefined && !(isNew && photo === null)) body.photo = photo;
    try { await onSave(body); } catch (x) { setErr(x.message); setErrors(x.errors || {}); setBusy(false); }
  }

  const showExisting = !isNew && initial.photoUrl && photo === undefined;
  return (
    <form className="inline-form" onSubmit={submit} noValidate>
      {err && <div className="form-error" role="alert">{err}</div>}
      <div className="form-grid">
        <div className="form-row">
          <label htmlFor={`rf-${uid}`}>First name <span aria-hidden="true">*</span></label>
          <input id={`rf-${uid}`} value={f.firstName} maxLength={60} required autoComplete="off" aria-invalid={!!errors.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
          {errors.firstName && <small className="field-err">{errors.firstName}</small>}
        </div>
        <div className="form-row">
          <label htmlFor={`rp-${uid}`}>Pet name</label>
          <input id={`rp-${uid}`} value={f.petName} maxLength={60} autoComplete="off" aria-invalid={!!errors.petName} onChange={(e) => setF({ ...f, petName: e.target.value })} />
          {errors.petName && <small className="field-err">{errors.petName}</small>}
        </div>
      </div>
      <div className="form-row">
        <label htmlFor={`rt-${uid}`}>Review <span aria-hidden="true">*</span></label>
        <textarea id={`rt-${uid}`} rows="5" value={f.text} maxLength={1500} required aria-invalid={!!errors.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
        <small className="muted">{f.text.length} / 1500</small>
        {errors.text && <small className="field-err">{errors.text}</small>}
      </div>
      <div className="form-row">
        <span className="label-like" id={`rph-${uid}`}>Photo</span>
        <div className="photo-edit" role="group" aria-labelledby={`rph-${uid}`}>
          {photo ? <img src={photo} alt="Preview of the new photo" className="photo-prev" />
            : showExisting ? <ReviewPhoto url={initial.photoUrl} name={f.petName || f.firstName} size={120} />
            : <div className="photo-prev empty">No photo</div>}
          <div className="photo-btns">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-file" id={`rfile-${uid}`} aria-label="Choose a photo" />
            <button type="button" className="btn small" onClick={() => fileRef.current?.click()}>{photo || showExisting ? 'Replace photo' : 'Choose photo'}</button>
            {(photo || showExisting) && <button type="button" className="btn small danger" onClick={() => setPhoto(photo && !isNew && initial.photoUrl ? undefined : null)}>{photo && initial?.photoUrl ? 'Keep old photo' : 'Remove photo'}</button>}
            <small className="muted">Resized to 900 px automatically.</small>
            {photoErr && <small className="field-err" role="alert">{photoErr}</small>}
            {errors.photo && <small className="field-err" role="alert">{errors.photo}</small>}
          </div>
        </div>
      </div>
      <label className="check"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Published on the website</label>
      <div className="form-actions">
        <button className="btn primary" disabled={busy || !f.firstName.trim() || !f.text.trim()}>{busy ? 'Saving…' : isNew ? 'Add review' : 'Save'}</button>
        <button type="button" className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

export default function ReviewsContent() {
  const { data, loading, error, reload } = useFetch(() => api('/admin/reviews'), []);
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { if (data) setItems(listOf(data)); }, [data]);

  async function add(body) {
    const created = await api('/admin/reviews', { method: 'POST', body });
    setItems((l) => [created, ...l]);
    setEditing(null);
    setMsg({ ok: true, text: 'Review added.' });
  }
  async function update(item, body) {
    const updated = await api(`/admin/reviews/${idOf(item)}`, { method: 'PATCH', body });
    setItems((l) => l.map((x) => (idOf(x) === idOf(item) ? { ...x, ...updated } : x)));
    setEditing(null);
    setMsg({ ok: true, text: 'Review saved.' });
  }
  async function togglePub(item) {
    setBusyId(idOf(item)); setMsg(null);
    try {
      const updated = await api(`/admin/reviews/${idOf(item)}`, { method: 'PATCH', body: { published: !item.published } });
      setItems((l) => l.map((x) => (idOf(x) === idOf(item) ? { ...x, published: !item.published, ...updated } : x)));
    } catch (e) { setMsg({ ok: false, text: e.message }); }
    setBusyId(null);
  }
  async function remove(item) {
    if (!window.confirm(`Delete the review from ${item.firstName}? This cannot be undone.`)) return;
    setBusyId(idOf(item)); setMsg(null);
    try {
      await api(`/admin/reviews/${idOf(item)}`, { method: 'DELETE' });
      setItems((l) => l.filter((x) => idOf(x) !== idOf(item)));
      setMsg({ ok: true, text: 'Review deleted.' });
    } catch (e) { setMsg({ ok: false, text: e.message }); }
    setBusyId(null);
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Customer reviews</h1>
          <p className="muted lead">The website shows the first name, pet name, review and photo of published reviews.</p>
        </div>
        {editing !== 'new' && <button className="btn primary" onClick={() => { setEditing('new'); setMsg(null); }}>Add review</button>}
      </div>
      {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</div>}
      {editing === 'new' && <section className="panel"><h2>New review</h2><ReviewForm onSave={add} onCancel={() => setEditing(null)} /></section>}
      {loading ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : items.length === 0 ? (
        <Empty>No reviews yet. Use "Add review" to add the first one.</Empty>
      ) : (
        <ul className="review-grid">
          {items.map((r) => (
            <li key={idOf(r)} className={`panel review-card ${r.published ? '' : 'unpub'}`}>
              {editing === idOf(r) ? (
                <ReviewForm initial={r} onSave={(b) => update(r, b)} onCancel={() => setEditing(null)} />
              ) : (
                <>
                  <div className="review-top">
                    <ReviewPhoto url={r.photoUrl} name={r.petName || r.firstName} size={96} />
                    <div>
                      <strong>{r.firstName}</strong>{r.petName && <span className="muted"> with {r.petName}</span>}
                      <div><span className={`chip ${r.published ? 'pub' : 'draft'}`}>{r.published ? 'Published' : 'Hidden'}</span></div>
                    </div>
                  </div>
                  <p className="pre">{r.text}</p>
                  <div className="row-actions">
                    <button className="btn small" onClick={() => togglePub(r)} disabled={busyId === idOf(r)}>{r.published ? 'Unpublish' : 'Publish'}</button>
                    <button className="btn small" onClick={() => { setEditing(idOf(r)); setMsg(null); }}>Edit</button>
                    <button className="btn small danger" onClick={() => remove(r)} disabled={busyId === idOf(r)}>Delete</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

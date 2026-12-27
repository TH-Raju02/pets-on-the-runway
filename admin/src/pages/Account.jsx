import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

export default function Account() {
  const { admin } = useAuth();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!f.currentPassword) local.currentPassword = 'Enter your current password';
    if (f.newPassword.length < 10) local.newPassword = 'Use at least 10 characters';
    else if (f.newPassword === f.currentPassword) local.newPassword = 'The new password must be different from the current one';
    if (f.confirm !== f.newPassword) local.confirm = 'The passwords do not match';
    setErrors(local);
    if (Object.keys(local).length) { setMsg(null); return; }
    setBusy(true); setMsg(null);
    try {
      const res = await api('/admin/change-password', { method: 'POST', body: { currentPassword: f.currentPassword, newPassword: f.newPassword } });
      setF({ currentPassword: '', newPassword: '', confirm: '' });
      setMsg({ ok: true, text: res?.message || 'Password changed.' });
    } catch (err) {
      setErrors(err.errors || {});
      setMsg({ ok: false, text: err.errors ? 'Please fix the highlighted fields.' : err.message });
    } finally {
      setBusy(false);
    }
  }

  const row = (k, label, auto) => (
    <div className="form-row">
      <label htmlFor={`pw-${k}`}>{label}</label>
      <input id={`pw-${k}`} type="password" autoComplete={auto} value={f[k]} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `pw-${k}-err` : undefined} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {errors[k] && <small id={`pw-${k}-err`} className="field-err">{errors[k]}</small>}
    </div>
  );

  return (
    <>
      <h1>My account</h1>
      {admin && <p className="muted lead">Signed in as {admin.email}</p>}
      <form className="panel form-narrow" onSubmit={submit} noValidate>
        <h2>Change password</h2>
        {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>{msg.text}</div>}
        {row('currentPassword', 'Current password', 'current-password')}
        {row('newPassword', 'New password (at least 10 characters)', 'new-password')}
        {row('confirm', 'Confirm new password', 'new-password')}
        <div className="form-actions">
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
        </div>
      </form>
    </>
  );
}

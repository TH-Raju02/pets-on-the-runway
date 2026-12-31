import { useState } from 'react';
import { api, apiBlob, downloadCsv } from '../../api.js';
import { fmtDateTime } from '../../constants.js';

// Pet Traveler Passports: issue (deposit-gated), download, print, regenerate and email per pet.
export default function PassportPanel({ b, onChange }) {
  const [nanny, setNanny] = useState(b.flightNannyName || '');
  const [send, setSend] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const issued = (b.passports || []).length > 0;

  async function issue(petNumber) {
    const what = petNumber ? `the passport for ${b.pets?.[petNumber - 1]?.name}` : 'the passports';
    const verb = issued ? `Regenerate ${what}` : `Issue ${what}`;
    if (!window.confirm(`${verb}${send ? ' and email ' + (petNumber ? 'it' : 'them') + ' to ' + b.customer?.email : ''}?`)) return;
    setBusy(true); setMsg(null);
    try {
      const r = await api(`/admin/bookings/${b.id}/passports`, { method: 'POST', body: { flightNannyName: nanny, sendEmail: send, ...(petNumber ? { petNumber } : {}) } });
      onChange(r);
      const mail = r.passportEmail === 'sent' ? `Emailed to ${b.customer?.email}.` : r.passportEmail === 'not-sent' ? 'The email could not be sent (check the email settings). You can still download the PDFs below.' : 'Email not sent.';
      setMsg({ ok: r.passportEmail !== 'not-sent', text: `Passports ready. ${mail}` });
    } catch (e) { setMsg({ ok: false, text: e.message }); } finally { setBusy(false); }
  }
  async function print(n) {
    try {
      const res = await apiBlob(`/admin/bookings/${b.id}/passports/${n}/pdf`);
      const url = URL.createObjectURL(await res.blob());
      const f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
      f.src = url;
      f.onload = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { window.open(url, '_blank'); } setTimeout(() => { f.remove(); URL.revokeObjectURL(url); }, 60000); };
      document.body.appendChild(f);
    } catch (e) { setMsg({ ok: false, text: e.message }); }
  }
  async function download(n) {
    try { await downloadCsv(`/admin/bookings/${b.id}/passports/${n}/pdf`); } catch (e) { setMsg({ ok: false, text: e.message }); }
  }

  return (
    <section className="panel" id="passports">
      <h2>Pet Traveler Passports</h2>
      {!b.depositReceived ? (
        <p className="muted">Passports can be issued once the $250 deposit is marked as received.</p>
      ) : (
        <>
          <p className="muted">One passport (and PDF) per pet. Enter the flight nanny who will travel with the pet{issued ? ', then regenerate to apply a correction' : ''}.</p>
          <div className="act" style={{ maxWidth: 420 }}>
            <label htmlFor="nanny">Flight nanny name</label>
            <input id="nanny" value={nanny} maxLength={80} onChange={(e) => setNanny(e.target.value)} placeholder="e.g. Maria Lopez" />
          </div>
          <label style={{ display: 'flex', gap: '.5rem', alignItems: 'center', margin: '.8rem 0' }}>
            <input type="checkbox" checked={send} onChange={(e) => setSend(e.target.checked)} /> Email the passports to the customer ({b.customer?.email})
          </label>
          <button className="btn primary" disabled={busy || !nanny.trim()} onClick={() => issue()}>
            {busy ? 'Working…' : issued ? 'Regenerate all passports' : 'Issue passports'}
          </button>
          {msg && <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'} style={{ marginTop: '1rem' }}>{msg.text}</div>}
          {issued && (
            <>
              <h3 style={{ marginTop: '1.2rem' }}>Issued {fmtDateTime(b.passportIssuedAt)}{b.passportIssuedBy ? ` by ${b.passportIssuedBy}` : ''}</h3>
              {b.passportEmail?.status && (
                <p className={b.passportEmail.status === 'sent' ? 'deposit-ok' : 'form-error'} role={b.passportEmail.status === 'sent' ? undefined : 'alert'}>
                  {b.passportEmail.status === 'sent' ? `Email delivered to ${b.passportEmail.to} on ${fmtDateTime(b.passportEmail.at)}.` : `Email to ${b.passportEmail.to} FAILED on ${fmtDateTime(b.passportEmail.at)}. Download the PDFs or use Regenerate & email to retry.`}
                </p>
              )}
              <ul className="ticks">
                {b.passports.map((pp) => (
                  <li key={pp.petIndex} className="yes">
                    <strong>{pp.number}</strong> · {b.pets?.[pp.petIndex]?.name}{' '}
                    <span className="pp-actions" style={{ display: 'inline-flex', gap: '.4rem', flexWrap: 'wrap', marginLeft: '.4rem' }}>
                      <button className="btn small" onClick={() => download(pp.petIndex + 1)}>Download PDF</button>
                      <button className="btn small" onClick={() => print(pp.petIndex + 1)}>Print</button>
                      <button className="btn small" disabled={busy || !nanny.trim()} onClick={() => issue(pp.petIndex + 1)}>Regenerate{send ? ' & email' : ''}</button>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { BOOKING_STATUSES, fmtDate, fmtDateTime } from '../constants.js';
import { StatusChip, Loading, ErrorBox, Field, useFetch, PetPhoto } from '../components.jsx';
import PassportPanel from './booking/PassportPanel.jsx';

const place = (p) => [p?.airport, p?.city].filter(Boolean).join(' · ');

export default function BookingDetail() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => api(`/admin/bookings/${id}`), [id]);
  const [booking, setBooking] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (data) {
      setBooking(data);
      setNotes(data.adminNotes || '');
    }
  }, [data]);

  if (loading && !booking) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!booking) return null;
  const b = booking;

  async function patch(body, okText) {
    setBusy(true);
    setMsg(null);
    try {
      const updated = await api(`/admin/bookings/${id}`, { method: 'PATCH', body });
      setBooking(updated);
      setNotes(updated.adminNotes || '');
      setMsg({ ok: true, text: okText });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  const history = [...(b.statusHistory || [])].reverse();

  return (
    <>
      <Link to="/bookings" className="back">
        ← Bookings
      </Link>
      <div className="page-head">
        <div>
          <h1>
            {b.reference} <StatusChip status={b.status} />
          </h1>
          <p className="muted">Submitted {fmtDateTime(b.createdAt)}</p>
        </div>
      </div>

      <div className="transport-banner" aria-label="Transport">
        <div>
          <span className="tb-label">Transport method</span>
          <span className="tb-value">{b.transportMethod === 'Air' ? 'Air (flight nanny)' : 'Ground (driver)'}</span>
        </div>
        {b.transportMethod === 'Air' && (
          <div>
            <span className="tb-label">Flight option</span>
            <span className="tb-value">{b.flightOption || '—'}</span>
          </div>
        )}
        <div>
          <span className="tb-label">Travel date</span>
          <span className="tb-value">
            {fmtDate(b.preferredTravelDate)}
            <small>{b.dateFlexible ? ' (flexible)' : ' (fixed)'}</small>
          </span>
        </div>
      </div>

      {msg && (
        <div className={msg.ok ? 'form-ok' : 'form-error'} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </div>
      )}

      <section className="panel actions">
        <div className="act">
          <label htmlFor="status">Status</label>
          <select id="status" value={b.status} disabled={busy} onChange={(e) => patch({ status: e.target.value }, `Status changed to ${e.target.value}.`)}>
            {BOOKING_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="act">
          <span className="lbl">$250 deposit</span>
          {b.depositReceived ? (
            <span className="deposit-ok">Received {fmtDateTime(b.depositReceivedAt)}</span>
          ) : (
            <button
              className="btn warm"
              disabled={busy}
              onClick={() => window.confirm('Mark the $250 deposit as received? This sets the status to Deposit Received.') && patch({ status: 'Deposit Received' }, 'Deposit marked as received.')}
            >
              Mark deposit received
            </button>
          )}
        </div>
      </section>

      <PassportPanel key={String(b.depositReceived)} b={b} onChange={setBooking} />

      <div className="two-col">
        <section className="panel">
          <h2>Customer</h2>
          <dl className="kvs">
            <Field label="Name">{b.customer?.fullName}</Field>
            <Field label="Email">{b.customer?.email && <a href={`mailto:${b.customer.email}`}>{b.customer.email}</a>}</Field>
            <Field label="Phone">{b.customer?.phone && <a href={`tel:${b.customer.phone}`}>{b.customer.phone}</a>}</Field>
          </dl>
        </section>
        <section className="panel">
          <h2>Journey</h2>
          <dl className="kvs">
            <Field label="Pickup">{place(b.pickup)}</Field>
            <Field label="Drop-off">{place(b.dropoff)}</Field>
            <Field label="Carrier">
              {b.carrier?.length ? `${b.carrier.length} × ${b.carrier.width} × ${b.carrier.height} ${b.carrier.unit || 'in'} (L × W × H)` : null}
            </Field>
          </dl>
        </section>
      </div>

      <section className="panel">
        <h2>Pets ({(b.pets || []).length})</h2>
        <div className="pets">
          {(b.pets || []).map((p, i) => (
            <div className="pet" key={i}>
              <PetPhoto url={p.photoUrl} name={p.name} />
              <strong>{p.name}</strong>
              <span>
                {p.animalType}
                {p.breed ? ` · ${p.breed}` : ''}
              </span>
              <span>Born {fmtDate(p.dateOfBirth)}</span>
              <span>{p.weightLbs} lbs</span>
              {(p.sex || p.color) && <span>{[p.sex, p.color].filter(Boolean).join(' · ')}</span>}
              {p.microchipNumber && <span>Microchip: <strong>{p.microchipNumber}</strong></span>}
              <span>Service animal: <strong>{p.serviceAnimal ? 'Yes' : 'No'}</strong></span>
              {Number(p.weightLbs) > 30 && (
                <span className={`chip weight-flag ${p.serviceAnimal ? 'ok' : 'warn'}`} role="note">
                  {p.serviceAnimal ? 'Service animal (over 30 lbs)' : 'Over 30 lbs'}
                </span>
              )}
              {p.serviceAnimal && !(Number(p.weightLbs) > 30) && <span className="chip weight-flag ok">Service animal</span>}
            </div>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Special instructions</h2>
          <p className="pre">{b.specialInstructions || 'None provided.'}</p>
        </section>
        <section className="panel">
          <h2>Acknowledgements</h2>
          <ul className="ticks">
            <li className={b.acknowledgements?.standbyDisclaimer ? 'yes' : 'no'}>Standby disclaimer {b.acknowledgements?.standbyDisclaimer ? 'accepted' : 'not accepted'}{b.transportMethod === 'Ground' && !b.acknowledgements?.standbyDisclaimer ? ' (not required for Ground)' : ''}</li>
            <li className={b.acknowledgements?.paymentTerms ? 'yes' : 'no'}>Payment terms {b.acknowledgements?.paymentTerms ? 'accepted' : 'not accepted'}</li>
          </ul>
          <p className="muted">Accepted {fmtDateTime(b.acknowledgements?.acceptedAt)}</p>
        </section>
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Admin notes</h2>
          <textarea rows="6" value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="Admin notes" placeholder="Internal notes (never shown to the customer)" />
          <button className="btn primary" disabled={busy || notes === (b.adminNotes || '')} onClick={() => patch({ adminNotes: notes }, 'Notes saved.')}>
            Save notes
          </button>
        </section>
        <section className="panel">
          <h2>Status history</h2>
          <ol className="timeline">
            {history.map((h, i) => (
              <li key={i}>
                <StatusChip status={h.status} />
                <span className="muted">
                  {fmtDateTime(h.changedAt)}
                  {h.changedBy ? ` · ${h.changedBy}` : ''}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}

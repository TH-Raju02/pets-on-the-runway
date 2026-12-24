import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { APPLICATION_STATUSES, fmtDateTime } from '../constants.js';
import { StatusChip, Loading, ErrorBox, Field, useFetch } from '../components.jsx';

const BREEDER_FIELDS = [
  ['Business name', 'businessName'],
  ['Contact name', 'contactName'],
  ['Email', 'email', 'email'],
  ['Phone', 'phone', 'tel'],
  ['Website / social', 'websiteOrSocial', 'url'],
  ['Animal types', 'animalTypes'],
  ['Average transport volume', 'averageTransportVolume'],
  ['Transport frequency', 'transportFrequency'],
  ['Pickup locations', 'pickupLocations', null, true],
  ['Applicant notes', 'notes', null, true],
];
const NANNY_FIELDS = [
  ['Full name', 'fullName'],
  ['Email', 'email', 'email'],
  ['Phone', 'phone', 'tel'],
  ['Home airport', 'homeAirport'],
  ['Travel availability', 'travelAvailability', null, true],
  ['Airline travel experience', 'airlineTravelExperience', null, true],
  ['Pet handling experience', 'petHandlingExperience', null, true],
  ['Qualifications / references', 'qualificationsOrReferences', null, true],
  ['Applicant notes', 'notes', null, true],
];

function render(v, link) {
  if (Array.isArray(v)) return v.join(', ');
  if (!v) return null;
  if (link === 'email') return <a href={`mailto:${v}`}>{v}</a>;
  if (link === 'tel') return <a href={`tel:${v}`}>{v}</a>;
  if (link === 'url') {
    const href = /^https?:\/\//i.test(v) ? v : /^[\w.-]+\.[a-z]{2,}/i.test(v) ? `https://${v}` : null;
    return href ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {v}
      </a>
    ) : (
      v
    );
  }
  return <span className="pre">{v}</span>;
}

export default function ApplicationDetail({ kind }) {
  const { id } = useParams();
  const isBreeder = kind === 'breeders';
  const fields = isBreeder ? BREEDER_FIELDS : NANNY_FIELDS;
  const { data, loading, error, reload } = useFetch(() => api(`/admin/${kind}/${id}`), [kind, id]);
  const [item, setItem] = useState(null);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (data) {
      setItem(data);
      setNotes(data.adminNotes || '');
    }
  }, [data]);

  if (loading && !item) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!item) return null;

  async function patch(body, okText) {
    setBusy(true);
    setMsg(null);
    try {
      const u = await api(`/admin/${kind}/${id}`, { method: 'PATCH', body });
      setItem(u);
      setNotes(u.adminNotes || '');
      setMsg({ ok: true, text: okText });
    } catch (e) {
      setMsg({ ok: false, text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Link to={`/${kind}`} className="back">
        ← {isBreeder ? 'Breeders' : 'Flight nannies'}
      </Link>
      <div className="page-head">
        <div>
          <h1>
            {isBreeder ? item.businessName : item.fullName} <StatusChip status={item.status} />
          </h1>
          <p className="muted">
            {item.reference} · Submitted {fmtDateTime(item.createdAt)}
          </p>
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
          <select id="status" value={item.status} disabled={busy} onChange={(e) => patch({ status: e.target.value }, `Status changed to ${e.target.value}.`)}>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="panel">
        <h2>Application</h2>
        <dl className="kvs">
          {fields.map(([label, key, link, wide]) => (
            <Field key={key} label={label} wide={wide}>
              {render(item[key], link)}
            </Field>
          ))}
        </dl>
      </section>

      <section className="panel">
        <h2>Admin notes</h2>
        <textarea rows="5" value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="Admin notes" placeholder="Internal notes" />
        <button className="btn primary" disabled={busy || notes === (item.adminNotes || '')} onClick={() => patch({ adminNotes: notes }, 'Notes saved.')}>
          Save notes
        </button>
      </section>
    </>
  );
}

import { useEffect, useState } from 'react';
import { STATUS_COLORS } from './constants.js';
import { apiBlob, downloadCsv } from './api.js';

export function StatusChip({ status }) {
  const [bg, fg] = STATUS_COLORS[status] || ['#E8EDF2', '#24384A'];
  return (
    <span className="chip" style={{ background: bg, color: fg }}>
      {status}
    </span>
  );
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="state" role="status">
      <span className="spinner" /> {label}
    </div>
  );
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="state error" role="alert">
      <p>{error?.message || String(error)}</p>
      {onRetry && (
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ children }) {
  return <div className="state empty">{children}</div>;
}

export function Pagination({ page, totalPages, total, onPage }) {
  if (!totalPages || totalPages <= 1)
    return total ? <div className="pager"><span>{total} result{total === 1 ? '' : 's'}</span></div> : null;
  return (
    <div className="pager">
      <span>
        Page {page} of {totalPages} · {total} results
      </span>
      <div>
        <button className="btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button className="btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}

export function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Simple fetch hook: returns { data, loading, error, reload } */
export function useFetch(fn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => live && setState({ data, loading: false, error: null }))
      .catch((error) => live && setState({ data: null, loading: false, error }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

export function Field({ label, children, wide }) {
  return (
    <div className={`kv ${wide ? 'wide' : ''}`}>
      <dt>{label}</dt>
      <dd>{children || '—'}</dd>
    </div>
  );
}

export function ExportButton({ path, params }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    try { await downloadCsv(path, params); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <span>
      <button className="btn" onClick={go} disabled={busy}>{busy ? 'Preparing…' : 'Export CSV'}</button>
      {err && <span className="muted" role="alert" style={{ marginLeft: '.5rem', color: '#b3261e' }}>{err}</span>}
    </span>
  );
}

// Pet photos need the admin token, so load them as blobs rather than plain <img src>.
export function PetPhoto({ url, name }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let off = false, obj;
    if (!url) return undefined;
    apiBlob(url.replace(/^\/api/, '')).then((r) => r.blob()).then((b) => { if (!off) { obj = URL.createObjectURL(b); setSrc(obj); } }).catch(() => {});
    return () => { off = true; if (obj) URL.revokeObjectURL(obj); };
  }, [url]);
  if (!url) return null;
  return src
    ? <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Photo of ${name}`} style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 12 }} /></a>
    : <div style={{ width: 96, height: 96, borderRadius: 12, background: '#e8eef4' }} aria-label="Loading photo" />;
}

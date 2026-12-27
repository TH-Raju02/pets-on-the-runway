import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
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

/**
 * Like useFetch, but refreshes silently every `ms` (paused while the tab is hidden).
 * Silent refreshes never flip `loading` and never replace data with an error.
 */
export function useLiveFetch(fn, deps, ms = 30000) {
  const [state, setState] = useState({ data: null, loading: true, error: null, updatedAt: null, refreshing: false });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const gen = useRef(0);

  const run = useCallback((silent) => {
    const my = ++gen.current;
    setState((s) => (silent ? { ...s, refreshing: true } : { data: null, loading: true, error: null, updatedAt: null, refreshing: false }));
    return fnRef.current()
      .then((data) => {
        if (my === gen.current) setState({ data, loading: false, error: null, updatedAt: Date.now(), refreshing: false });
      })
      .catch((error) => {
        if (my !== gen.current) return;
        setState((s) => (silent && s.data ? { ...s, refreshing: false, staleError: error } : { data: null, loading: false, error, updatedAt: null, refreshing: false }));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    run(false);
    return () => { gen.current += 1; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const tick = () => { if (document.visibilityState === 'visible') run(true); };
    const id = setInterval(tick, ms);
    const onVis = () => { if (document.visibilityState === 'visible') run(true); };
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [run, ms]);

  return { ...state, reload: () => run(false), refresh: () => run(true) };
}

export function LiveStatus({ updatedAt, refreshing, onRefresh, failed }) {
  const [, setNow] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);
  let text = 'Loading…';
  if (updatedAt) {
    const s = Math.round((Date.now() - updatedAt) / 1000);
    text = s < 10 ? 'Updated just now' : s < 60 ? `Updated ${Math.floor(s / 10) * 10}s ago` : `Updated ${Math.floor(s / 60)} min ago`;
  }
  return (
    <span className="live-status">
      <span className="muted" role="status" aria-live="off">{failed ? 'Could not refresh, showing last data. ' : ''}{text}</span>
      <button className="btn small" onClick={onRefresh} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Refresh'}</button>
    </span>
  );
}

/** Warn on tab close and on in-app navigation while `dirty`. Needs a data router. */
export function useUnsavedWarning(dirty) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      if (window.confirm('You have unsaved changes. Leave this page and lose them?')) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
}

// Review photos need the token for unpublished items, so load as blobs.
export function ReviewPhoto({ url, name, size = 120 }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let off = false, obj;
    setSrc(null);
    if (!url) return undefined;
    const id = /\/reviews\/([^/]+)\/photo/.exec(url)?.[1];
    if (!id) return undefined;
    apiBlob(`/admin/reviews/${id}/photo`).then((r) => r.blob()).then((b) => { if (!off) { obj = URL.createObjectURL(b); setSrc(obj); } }).catch(() => {});
    return () => { off = true; if (obj) URL.revokeObjectURL(obj); };
  }, [url]);
  const box = { width: size, height: size, borderRadius: 12, flexShrink: 0 };
  if (!url) return <div style={{ ...box, background: '#e8eef4', display: 'grid', placeItems: 'center', color: '#5b6f80', fontSize: '.8rem' }}>No photo</div>;
  return src
    ? <img src={src} alt={`Photo of ${name || 'pet'}`} style={{ ...box, objectFit: 'cover' }} />
    : <div style={{ ...box, background: '#e8eef4' }} aria-label="Loading photo" />;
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

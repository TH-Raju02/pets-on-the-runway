import { useEffect, useState } from 'react';
import { STATUS_COLORS } from './constants.js';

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

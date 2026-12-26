import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { APPLICATION_STATUSES, fmtDate } from '../constants.js';
import { StatusChip, Loading, ErrorBox, Empty, Pagination, useDebounced, useFetch, ExportButton } from '../components.jsx';

export default function ApplicationsList({ kind }) {
  const isBreeder = kind === 'breeders';
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const q = { search: sp.get('search') || '', status: sp.get('status') || '', page: Number(sp.get('page')) || 1 };
  const [text, setText] = useState(q.search);
  const debounced = useDebounced(text);

  const update = (patch) => {
    const next = { ...q, ...patch };
    if (!('page' in patch)) next.page = 1;
    const p = {};
    Object.entries(next).forEach(([k, v]) => {
      if (v && !(k === 'page' && v === 1)) p[k] = v;
    });
    setSp(p, { replace: true });
  };

  useEffect(() => {
    if (debounced !== q.search) update({ search: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // reset local search box when switching between breeders and nannies
  useEffect(() => setText(sp.get('search') || ''), [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const { data, loading, error, reload } = useFetch(
    () => api(`/admin/${kind}`, { params: { ...q, limit: 20, sort: '-createdAt' } }),
    [kind, JSON.stringify(q)],
  );
  const hasFilters = q.search || q.status;

  return (
    <>
      <div className="page-head">
        <h1>{isBreeder ? 'Breeder applications' : 'Flight nanny applications'}</h1>
        <ExportButton path={`/admin/${kind}/export.csv`} params={{ search: q.search, status: q.status }} />
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label="Search"
          placeholder={isBreeder ? 'Search business, contact, email, reference' : 'Search name, email, airport, reference'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="grow"
        />
        <select aria-label="Status" value={q.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        {hasFilters && (
          <button
            className="btn"
            onClick={() => {
              setText('');
              setSp({}, { replace: true });
            }}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <Empty>{hasFilters ? 'No applications match these filters.' : 'No applications yet.'}</Empty>
      ) : (
        <>
          <table className="table responsive">
            <thead>
              <tr>
                <th>Reference</th>
                <th>{isBreeder ? 'Business' : 'Name'}</th>
                {isBreeder && <th>Contact</th>}
                <th>Email</th>
                <th>{isBreeder ? 'Animals' : 'Home airport'}</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((a) => (
                <tr key={a.id} className="clickable" onClick={() => nav(`/${kind}/${a.id}`)}>
                  <td data-label="Reference">
                    <Link to={`/${kind}/${a.id}`} onClick={(e) => e.stopPropagation()}>
                      <strong>{a.reference}</strong>
                    </Link>
                  </td>
                  <td data-label={isBreeder ? 'Business' : 'Name'}>{isBreeder ? a.businessName : a.fullName}</td>
                  {isBreeder && <td data-label="Contact">{a.contactName}</td>}
                  <td data-label="Email">{a.email}</td>
                  <td data-label={isBreeder ? 'Animals' : 'Home airport'}>{isBreeder ? (a.animalTypes || []).join(', ') : a.homeAirport}</td>
                  <td data-label="Status">
                    <StatusChip status={a.status} />
                  </td>
                  <td data-label="Submitted">{fmtDate(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPage={(p) => update({ page: p })} />
        </>
      )}
    </>
  );
}

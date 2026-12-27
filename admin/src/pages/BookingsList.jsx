import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { BOOKING_STATUSES, TRANSPORT_METHODS, FLIGHT_OPTIONS, fmtDate } from '../constants.js';
import { StatusChip, Loading, ErrorBox, Empty, Pagination, useDebounced, useLiveFetch, LiveStatus, ExportButton } from '../components.jsx';

export default function BookingsList() {
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const q = {
    search: sp.get('search') || '',
    status: sp.get('status') || '',
    transportMethod: sp.get('transportMethod') || '',
    flightOption: sp.get('flightOption') || '',
    from: sp.get('from') || '',
    to: sp.get('to') || '',
    page: Number(sp.get('page')) || 1,
  };
  const [text, setText] = useState(q.search);
  const debounced = useDebounced(text);

  const update = (patch) => {
    const next = { ...q, ...patch };
    if (!('page' in patch)) next.page = 1;
    if (next.transportMethod === 'Ground') next.flightOption = '';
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

  const key = JSON.stringify(q);
  const { data, loading, error, reload, refresh, refreshing, updatedAt, staleError } = useLiveFetch(
    () => api('/admin/bookings', { params: { ...q, limit: 20, sort: '-createdAt' } }),
    [key],
  );

  const hasFilters = q.search || q.status || q.transportMethod || q.flightOption || q.from || q.to;
  const clear = () => {
    setText('');
    setSp({}, { replace: true });
  };

  return (
    <>
      <div className="page-head">
        <h1>Bookings</h1>
        <div className="head-tools">
          <LiveStatus updatedAt={updatedAt} refreshing={refreshing} onRefresh={refresh} failed={!!staleError} />
          <ExportButton path="/admin/bookings/export.csv" params={{ search: q.search, status: q.status, transportMethod: q.transportMethod, flightOption: q.flightOption, from: q.from, to: q.to }} />
        </div>
      </div>

      <div className="filters">
        <input
          type="search"
          aria-label="Search bookings"
          placeholder="Search reference, name, email, phone, pet, city, airport"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="grow"
        />
        <select aria-label="Status" value={q.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select aria-label="Transport method" value={q.transportMethod} onChange={(e) => update({ transportMethod: e.target.value })}>
          <option value="">Air or Ground</option>
          {TRANSPORT_METHODS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Flight option"
          value={q.flightOption}
          disabled={q.transportMethod === 'Ground'}
          onChange={(e) => update({ flightOption: e.target.value })}
        >
          <option value="">Any flight option</option>
          {FLIGHT_OPTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="date-f">
          From
          <input type="date" value={q.from} onChange={(e) => update({ from: e.target.value })} />
        </label>
        <label className="date-f">
          To
          <input type="date" value={q.to} onChange={(e) => update({ to: e.target.value })} />
        </label>
        {hasFilters && (
          <button className="btn" onClick={clear}>
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox error={error} onRetry={reload} />
      ) : data.items.length === 0 ? (
        <Empty>{hasFilters ? 'No bookings match these filters.' : 'No bookings yet.'}</Empty>
      ) : (
        <>
          <table className="table responsive">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Pets</th>
                <th>Route</th>
                <th>Travel date</th>
                <th>Transport</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b.id} onClick={() => nav(`/bookings/${b.id}`)} className={`clickable${b.status === 'New Request' ? ' is-new' : ''}`}>
                  <td data-label="Reference">
                    <Link to={`/bookings/${b.id}`} onClick={(e) => e.stopPropagation()}>
                      <strong>{b.reference}</strong>
                    </Link>
                  </td>
                  <td data-label="Customer">{b.customer?.fullName}</td>
                  <td data-label="Pets">{(b.pets || []).map((p) => p.name).join(', ')}</td>
                  <td data-label="Route">
                    {b.pickup?.airport || b.pickup?.city} → {b.dropoff?.airport || b.dropoff?.city}
                  </td>
                  <td data-label="Travel date">{fmtDate(b.preferredTravelDate)}</td>
                  <td data-label="Transport">
                    <span className="tag">{b.transportMethod}</span>
                    {b.transportMethod === 'Air' && b.flightOption && <span className="tag alt">{b.flightOption}</span>}
                  </td>
                  <td data-label="Status">
                    <StatusChip status={b.status} />
                  </td>
                  <td data-label="Submitted">{fmtDate(b.createdAt)}</td>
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

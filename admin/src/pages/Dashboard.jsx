import { Link } from 'react-router-dom';
import { BOOKING_STATUSES, fmtDate, fmtDateTime } from '../constants.js';
import { StatusChip, Loading, ErrorBox, Empty, LiveStatus } from '../components.jsx';
import { useStats } from '../Layout.jsx';

const PATHS = { booking: 'bookings', breeder: 'breeders', nanny: 'nannies' };
const LABELS = { booking: 'Booking', breeder: 'Breeder', nanny: 'Flight nanny' };

export default function Dashboard() {
  const { data, loading, error, reload, refresh, refreshing, updatedAt, staleError } = useStats();
  if (loading) return <Loading />;
  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!data) return null;

  const cards = [
    { label: 'Bookings', n: data.counts.bookings, week: data.newThisWeek.bookings, to: '/bookings' },
    { label: 'Breeder applications', n: data.counts.breeders, week: data.newThisWeek.breeders, to: '/breeders' },
    { label: 'Flight nanny applications', n: data.counts.nannies, week: data.newThisWeek.nannies, to: '/nannies' },
  ];

  return (
    <>
      <div className="page-head">
        <h1>Dashboard</h1>
        <LiveStatus updatedAt={updatedAt} refreshing={refreshing} onRefresh={refresh} failed={!!staleError} />
      </div>
      <div className="cards">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card stat">
            <span className="stat-label">{c.label}</span>
            <span className="stat-n">{c.n}</span>
            <span className="stat-sub">{c.week} new this week</span>
          </Link>
        ))}
      </div>

      <section className="panel">
        <h2>Bookings by status</h2>
        <div className="chips-row">
          {BOOKING_STATUSES.map((s) => (
            <Link key={s} to={`/bookings?status=${encodeURIComponent(s)}`} className="status-link">
              <StatusChip status={s} /> <strong>{data.bookingsByStatus?.[s] ?? 0}</strong>
            </Link>
          ))}
        </div>
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Upcoming deliveries</h2>
          {data.upcomingDeliveries.length === 0 ? (
            <Empty>No deliveries in the next 30 days.</Empty>
          ) : (
            <ul className="list">
              {data.upcomingDeliveries.map((d) => (
                <li key={d.id}>
                  <Link to={`/bookings/${d.id}`}>
                    <div className="li-top">
                      <strong>{fmtDate(d.preferredTravelDate)}</strong>
                      <StatusChip status={d.status} />
                    </div>
                    <div>
                      {d.customerName} · {(d.petNames || []).join(', ')}
                    </div>
                    <div className="muted">
                      {d.reference} · {d.route}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Recent activity</h2>
          {data.recentActivity.length === 0 ? (
            <Empty>No activity yet.</Empty>
          ) : (
            <ul className="list">
              {data.recentActivity.map((a) => (
                <li key={`${a.type}-${a.id}`}>
                  <Link to={`/${PATHS[a.type]}/${a.id}`}>
                    <div className="li-top">
                      <strong>{a.title}</strong>
                      <StatusChip status={a.status} />
                    </div>
                    <div className="muted">
                      {LABELS[a.type]} · {a.reference} · {fmtDateTime(a.createdAt)}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

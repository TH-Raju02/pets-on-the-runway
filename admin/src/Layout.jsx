import { useState, useEffect, createContext, useContext } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import { api } from './api.js';
import { useLiveFetch } from './components.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/bookings', label: 'Bookings', badge: true },
  { to: '/breeders', label: 'Breeders' },
  { to: '/nannies', label: 'Flight Nannies' },
];
const CONTENT_NAV = [
  { to: '/content/contact', label: 'Contact details' },
  { to: '/content/privacy', label: 'Privacy Policy' },
  { to: '/content/terms', label: 'Terms & Conditions' },
  { to: '/content/faq', label: 'FAQ' },
  { to: '/content/reviews', label: 'Customer reviews' },
];

const StatsCtx = createContext(null);
/** Shared, auto-refreshing /admin/stats (dashboard and sidebar badge). */
export const useStats = () => useContext(StatsCtx);

export default function Layout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  const stats = useLiveFetch(() => api('/admin/stats'), []);
  const newCount = stats.data?.bookingsByStatus?.['New Request'] || 0;

  return (
    <StatsCtx.Provider value={stats}>
      <div className="shell">
        <header className="topbar">
          <img src="/brand/logo.png" alt="" width="36" height="36" />
          <strong>Pets on the Runway</strong>
          {newCount > 0 && <span className="badge" aria-label={`${newCount} new booking requests`}>{newCount}</span>}
          <button className="menu-btn" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Menu'}
          </button>
        </header>
        <aside id="sidebar" className={`sidebar ${open ? 'open' : ''}`}>
          <div className="brand">
            <img src="/brand/logo.png" alt="Pets on the Runway" width="72" height="72" />
            <span>Admin</span>
          </div>
          <nav aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end}>
                {n.label}
                {n.badge && newCount > 0 && <span className="badge" aria-label={`${newCount} new`}>{newCount}</span>}
              </NavLink>
            ))}
            <div className="nav-group" id="nav-content-label">Site content</div>
            <div role="group" aria-labelledby="nav-content-label" className="nav-sub">
              {CONTENT_NAV.map((n) => (
                <NavLink key={n.to} to={n.to}>{n.label}</NavLink>
              ))}
            </div>
          </nav>
          <div className="side-foot">
            {admin && <div className="who">{admin.name || admin.email}</div>}
            <NavLink to="/account" className="acct-link">My account</NavLink>
            <button className="logout" onClick={logout}>
              Log out
            </button>
          </div>
        </aside>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </StatsCtx.Provider>
  );
}

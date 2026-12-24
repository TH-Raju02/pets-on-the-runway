import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/bookings', label: 'Bookings' },
  { to: '/breeders', label: 'Breeders' },
  { to: '/nannies', label: 'Flight Nannies' },
];

export default function Layout() {
  const { admin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  return (
    <div className="shell">
      <header className="topbar">
        <img src="/brand/logo.png" alt="" width="36" height="36" />
        <strong>Pets on the Runway</strong>
        <button className="menu-btn" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </header>
      <aside id="sidebar" className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <img src="/brand/logo.png" alt="Pets on the Runway" width="72" height="72" />
          <span>Admin</span>
        </div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          {admin && <div className="who">{admin.name || admin.email}</div>}
          <button className="logout" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

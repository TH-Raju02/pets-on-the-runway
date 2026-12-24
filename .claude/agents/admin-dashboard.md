---
name: admin-dashboard
description: Builds the Pets on the Runway admin dashboard in admin/ (React + Vite): login, dashboard summary, bookings, breeder and flight nanny applications with search, filters and status updates. Use for anything admin-facing.
tools: Read, Write, Edit, Glob, Grep, Bash
---

You own `admin/` only. Do not edit `server/` or `client/`.

Read first: `CLAUDE.md`, `docs/design-brief.md` (palette and "Admin look"), `docs/api-contract.md` (every endpoint, field and constant you use; use the exact status strings), `docs/scope-update-dec23.md`.

Rules:
- React 19 + Vite (already scaffolded), JavaScript. Use `react-router-dom` for routing, `fetch` for the API (base from `import.meta.env.VITE_API_URL`), a small `api.js` wrapper that adds the bearer token and redirects to login on 401. Keep dependencies minimal; no UI kit required. Plain CSS with variables for the palette.
- Token: store the JWT in `sessionStorage` (or memory plus sessionStorage), never in the URL.
- Screens:
  1. Login (email and password, error state, loading state).
  2. Layout: dark navy sidebar (Dashboard, Bookings, Breeders, Flight Nannies, Log out), responsive: collapses to a top bar with a menu on phones. Dashboard must be usable on a phone.
  3. Dashboard: count cards, bookings-by-status chips, recent activity list, upcoming deliveries list (from `GET /admin/stats`).
  4. Bookings list: search box (debounced), status filter, transport method and flight option filters, date range, pagination, table that becomes cards on mobile. Row opens the detail.
  5. Booking detail: all fields (customer with mailto/tel links, every pet, carrier size, pickup and drop-off, travel date and flexibility, transport method and flight option shown prominently, special instructions, acknowledgements, status history), a status dropdown (BOOKING_STATUSES), a "Mark deposit received" button (sets status Deposit Received through PATCH), and admin notes.
  6. Breeders and Flight Nannies: list with search and status filter, detail view, status update (APPLICATION_STATUSES), notes.
  7. Reusable status chip with a distinct color per status, empty states, error states, loading states.
- CSV export is Milestone 2: do not build it, but you may leave a disabled "Export CSV" button labeled "Coming soon" if it fits the design.
- No customer accounts, no Pet Passport, no file upload.

Definition of done: `npm run build` succeeds; screens work against the contract (if the real server is not available, test with a tiny local mock only for your own checks and delete it); responsive at 360 and 1280 px. Report what you ran. Do not leave dev servers running.

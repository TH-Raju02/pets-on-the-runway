# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Fixed-price Fiverr project ($700, 3 milestones, 20 days from Dec 23, 2026) for Pets on the Runway LLC: a pet transport website, booking and application forms, and an admin dashboard. Milestone 1 is delivered and live on Netlify (site and admin) with the API on Render. Extra features built since: pet photo upload, CSV export, customer confirmation email, carrier/weight policy, and an admin "Site content" section (contact, privacy, terms, FAQ, reviews served by `GET /api/content`, with the website falling back to built-in text if the API is down). Original note: Milestone 1 code is written in all three apps (API, public site, admin) and each builds/tests locally. Not yet done: live preview deployment, browser/visual checks, Milestone 2 items (CSV export, email delivery config, application-form polish), and the directory is not a git repo. The Pet Traveler Passport ($200 add-on) is built: per-pet PDFs (`server/src/modules/passports/passport.pdf.js`), admin issue/download/print/regenerate panel (deposit-gated), public QR page `/verify/:token`, and email with one PDF per pet. No USDA claim is printed until `PASSPORT_USDA_LINE` is set. `docs/deployment-and-handover.md` is the go-live checklist. `docs/scope-update-dec23.md` lists the client's later requests and what is deferred (Pet Passport is NOT agreed or built).

`requirements/` holds the source of truth: the proposal PDF, screenshots of the Fiverr chat and order page, and two logo options. The Fiverr order and chat override the PDF where they differ (for example, the six booking statuses and CSV export are in the order, not the PDF). `docs/` holds our own documents: `user-journey.md` and `client-questions.md` are client-facing (keep them free of internal notes and names), and `project-checklist.md` is internal.

## Architecture

Three separate apps, one API. They are deliberately decoupled so a Flutter or React Native app can use the same API later.

- `server/`: Node.js + Express + MongoDB (Mongoose), ES modules, organized by feature in `src/modules/<name>/` (auth, bookings, applications, contact, content, passports, dashboard), each with its model, controller(s) and `*.routes.js`; `src/routes.js` mounts them; shared helpers are in `src/shared/` (middleware, utils, email, db). `src/app.js` exports `createApp()`; `src/index.js` connects and starts it. Public submit routes (`/api/bookings`, `/breeders`, `/nannies`, `/contact`) and JWT-protected `/api/admin/*`. **`docs/api-contract.md` is the source of truth shared by all three apps; change it first, then the code.** Validation errors use dotted keys like `pets.0.name`.
- `client/`: Next.js (app router, JavaScript) public website. Eight pages: Home, About, Services, Book Transportation, Breeder Application, Flight Nanny Application, Contact, Privacy & Terms.
- `admin/`: React + Vite dashboard (separate from the Next.js site, as the proposal specifies).

Domain rules that span files:
- Three submission types (booking, breeder application, flight nanny application), each saved to MongoDB and each triggering an email alert to the admin.
- Booking statuses (client's final list, Dec 23 7:38 PM) are exactly: New Request, Contacted, Quote Sent, Awaiting Confirmation, Deposit Received, Booked, Completed, Cancelled. This overrides the six in the Fiverr order. Breeder and nanny statuses are not specified by the client (assumed New, In Review, Approved, Declined). All constants live in `docs/api-contract.md` and `server/src/config/constants.js`.
- No customer accounts: only the administrator logs in. "Customers" in the dashboard are derived from bookings.
- Every submission must be validated server-side with spam protection, whatever the frontend does. Admin auth uses bcrypt and JWT with role-based access. Secrets go only in environment variables.
- Dashboard must provide search and filters on all three record types, recent activity, upcoming deliveries and CSV export.
- Out of scope (priced separately): payments, mobile app, live tracking, customer accounts, driver management, file uploads.

## Commands

Run each from its own folder. Run `npm install` there first.

```
cd server && cp .env.example .env && npm run dev   # API on :5000, check GET /api/health
cd client && npm run dev                           # site on :3000
cd admin  && npm run dev                           # dashboard on :5173
npm run build                                      # in client/ and admin/
```

API tests: `cd server && npm test` (node:test + mongodb-memory-server, downloads a mongod binary on first run; run one file with `node --test test/api.test.js`). Seed the admin with `npm run seed:admin` (needs `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`). No lint setup yet; client and admin have no tests.

## Environment

Copy `.env.example` to `.env` in `server/`, `client/` and `admin/` (`NEXT_PUBLIC_API_URL` and `VITE_API_URL` point at the API). For Milestone 1 the plan is free tiers: a free MongoDB Atlas cluster, a Gmail app password for test email (switch to Brevo or Resend before launch), and free Vercel and Render subdomains for previews. Deployment and accounts must end up under the client's own accounts (domain, hosting, MongoDB, GitHub) at handover, so keep configuration in environment variables and make the switch only a configuration change. Free MongoDB Atlas has no automated backups; the daily backup with 7-day retention promised in the order needs a paid tier or a scheduled backup script, and this is still open.

## Branding

Sky blue is the client's stated main color. The logos (`client/public/brand/`, copied to `admin/public/brand/`) are `logo.png` (a copy of `logo-option-a.png`, the working logo) and `logo-option-b.png` (dog and cat, "PET ON THE RUNWAY"). Which one is final is still an open client question. Design target: modern, clean, aviation-inspired, using real photos, not cartoon graphics or generic templates.

## Agents

`.claude/agents/` defines three stack agents (`backend-api`, `website-nextjs`, `admin-dashboard`). Each owns one folder and builds against `docs/api-contract.md`; `docs/design-brief.md` has the palette and the client's wording (use it as written). Client photos are in `client/public/images/`.

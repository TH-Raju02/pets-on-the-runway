# What is needed to complete the project

Source: Fiverr order #FO1E24F0C543, proposal PDF and chat. Order started Dec 23, 2026.

## 1. From the client (blocking items)

- [ ] Approval of `user-journey.md`
- [ ] Answers to `client-questions.md`
- [ ] Final logo (and any extra versions) and exact brand colours
- [ ] Real photographs (pets, airlines, carriers, flight nannies)
- [ ] Page text (About, Services, Contact) and Privacy Policy / Terms
- [ ] Questions for breeder and flight nanny forms
- [ ] Domain (and DNS access)
- [ ] Hosting accounts (frontend and backend)
- [ ] MongoDB Atlas account, under the client's email
- [ ] GitHub account / organization
- [ ] Email service account and sender address
- [ ] reCAPTCHA / Turnstile keys
- [ ] Admin email address(es) and login details

## 1a. Free-tier plan for Milestone 1 (decided)

Nothing is strictly needed from the client to start. Use free tiers now and switch to the client's accounts before launch.

| Need | Now (free) | Before launch |
|---|---|---|
| Database | Free MongoDB Atlas cluster (client's if ready, otherwise ours) | Change `MONGODB_URI` to the client's cluster |
| Email alerts | Gmail app password on a dedicated test account (needs 2-step verification) | Brevo or Resend on the client's domain |
| Preview hosting | Free Vercel subdomain (site, dashboard) and Render subdomain (API) | Client's domain and hosting |
| GitHub | Repo under our account (or the client's if ready) | Transfer to the client's account |

Notes: Render's free API sleeps when idle, so the first request can take 30-60 seconds (tell the client). Gmail limits sending and may land in spam, so it is for testing only.

## 2. Milestone 1 — Design and core build (Days 1–10, $300, due about Jan 2)

- [ ] Sitemap and UI design (aviation-inspired, sky blue, real photos)
- [ ] Dashboard layout design
- [ ] Brand setup: logo in header, nav, footer, favicon
- [ ] 8 responsive pages in Next.js: Home, About, Services, Book Transportation, Breeder Application, Flight Nanny Application, Contact, Privacy & Terms
- [ ] Express API foundation (config, error handling, validation, security middleware)
- [ ] MongoDB connection and models: Booking, BreederApplication, NannyApplication, Admin
- [ ] Working booking form → API → database
- [ ] Minimal admin view of a saved booking
- [ ] Live preview link
- [ ] **Approval check:** a test booking is saved and visible to the administrator

## 3. Milestone 2 — Forms, dashboard and alerts (Days 11–17, $300)

- [ ] Breeder application form (frontend and API)
- [ ] Flight nanny application form (frontend and API)
- [ ] Server-side validation on all three forms
- [ ] Spam protection (CAPTCHA and honeypot, rate limiting)
- [ ] Admin login (bcrypt, JWT, role-based access, brute-force protection)
- [ ] Dashboard home: summary, recent activity, upcoming deliveries
- [ ] Bookings: list, detail, search, filters, six statuses
- [ ] Breeder and nanny applications: list, detail, search, filters, status updates
- [ ] Customer / breeder / nanny records views
- [ ] CSV export for bookings and applications
- [ ] Email notifications for every new submission
- [ ] Mobile-friendly dashboard
- [ ] **Approval check:** all three forms work end to end on the preview link

## 4. Milestone 3 — Testing, launch and handover (Days 18–20, $100)

- [ ] Mobile testing (iPhone, Android, tablet, desktop)
- [ ] Security testing and fixes
- [ ] Daily database backups, 7-day retention, restore instructions
- [ ] Production deployment on the client's hosting and domain
- [ ] HTTPS, environment variables and restricted database permissions
- [ ] Email deliverability check (SPF / DKIM)
- [ ] Source code in the client's GitHub
- [ ] Documentation: setup, deployment, admin guide
- [ ] Handover walkthrough session
- [ ] **Approval check:** site live on the client's domain and handover complete
- [ ] 30 days of free support begins

## 5. Ongoing delivery tasks

- [ ] Weekly progress meeting via Fiverr
- [ ] Share a milestone-2 and milestone-3 custom offer on Fiverr after the previous milestone is approved
- [ ] Send a preview link after each milestone
- [ ] Give the client GitHub access during development
- [ ] APIs documented so a mobile app can be added later

## 5a. Milestone 1 build status (Dec 24)

- [x] API: all public and admin endpoints in `docs/api-contract.md`; 9 integration tests pass
- [x] Public site: 9 pages, full booking form, breeder, nanny and contact forms; production build passes
- [x] Admin: login, dashboard, bookings (search, filters, status, deposit), breeders, nannies; build passes
- [x] End-to-end API check: booking saved, found by admin search, validation errors correct, CORS works for both front-ends
- [ ] Visual check in a browser at phone and desktop widths (not done)
- [ ] Booking form and admin tried against the live API in a browser (not done)
- [ ] Live preview deployment (needs MongoDB Atlas, Vercel and Render accounts)
- [ ] Client decision on Pet Passport (see `docs/scope-update-dec23.md`)

## 6. Project setup status (done)

- [x] Folder structure: `docs/`, `client/`, `admin/`, `server/`
- [x] Logos copied to `client/public/brand` and `admin/public/brand`
- [x] Server skeleton (Express, health route, config, `.env.example`)
- [x] Client skeleton (Next.js app router)
- [x] Admin skeleton (React + Vite)
- [x] `.gitignore`, root README
- [ ] `npm install` in each app (waiting for approval)
- [ ] Git repository created (waiting for the client's GitHub)

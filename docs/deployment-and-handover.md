# Deployment and handover checklist

## Apps and where they run
| App | Folder | Host | Build / start | Key settings |
|---|---|---|---|---|
| API | `server/` | Render (Web Service) | `npm install` / `npm start` | see below |
| Website | `client/` | Netlify | `npm run build`, base dir `client` | `NEXT_PUBLIC_API_URL` |
| Admin | `admin/` | Netlify | `npm run build`, base dir `admin`, publish `dist` | `VITE_API_URL` |

## API environment variables (Render)
`MONGODB_URI`, `JWT_SECRET` (long random), `NODE_ENV=production`, `CLIENT_URL` (website origin), `ADMIN_URL` (admin origin; several origins may be comma-separated),
`ADMIN_NOTIFY_EMAIL` (business inbox, petsontherunway@yahoo.com), `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`,
`SITE_URL` (public website address printed in passport QR codes), `PASSPORT_USDA_LINE` (leave empty until the client gives the wording).
Secrets are entered by the client in his own Render account; never send them in chat.

## Go-live checks (run in this order)
1. `GET /api/health` returns `db: connected`.
2. Admin login works; Site content pages load.
3. Submit a test booking with two pets and photos: reference shown, alert email received, customer confirmation received.
4. In admin: mark deposit received, issue passports with a nanny name, download and print one PDF, regenerate one pet, confirm the customer email arrives with one PDF per pet.
5. Scan the QR code on a phone: the verification page shows the status and no owner details.
6. Cancel the test booking: the QR page shows "not valid"; a new passport cannot be issued.
7. Unpaid booking: "Issue passports" stays locked.
8. Export CSV from bookings, breeders and nannies.
9. Delete test data (bookings, photos) before launch.

## Before launch / at handover
- Accounts moved to the client's own: GitHub, Render, MongoDB Atlas, Netlify, Brevo, domain (he invites us, we never hold his passwords).
- MongoDB on a paid tier with automated daily backups (free M0 has none). Passport data lives in the bookings, so it is included.
- Render on a paid instance (the free one sleeps and the first request takes 30 to 60 seconds).
- Brevo: domain verified (SPF and DKIM at the domain provider), `MAIL_FROM` on that domain.
- After the domain move: update `CLIENT_URL`, `ADMIN_URL`, `SITE_URL`, `NEXT_PUBLIC_API_URL`, `VITE_API_URL`, then regenerate issued passports so their QR codes point to the new address.
- Create the client's own admin account (`npm run seed:admin`) and have him change the password under My account.
- Run `npm audit` in all three apps (currently 0 vulnerabilities) and `npm test` in `server/`.
- Photos are stored in MongoDB; move to object storage (for example Cloudinary) if volume grows.

## Extending the passport later
Passport data is derived from the booking plus `passports[]` (number and token per pet). PDF design lives in `server/src/modules/passports/passport.pdf.js` (one function per page), so extra designs, travel history or customer access are additions, not a rebuild.

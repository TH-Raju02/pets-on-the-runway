# API contract (v1)

Single source of truth shared by `server/`, `client/` and `admin/`. If you need to change it, change this file first and tell the other stacks.

Base URL: `http://localhost:5000/api` (env `NEXT_PUBLIC_API_URL` / `VITE_API_URL` point here, already including `/api`).
All bodies are JSON. Errors always look like:

```json
{ "message": "Validation failed", "errors": { "email": "Enter a valid email address" } }
```
`errors` is only present for validation failures (HTTP 400). Other codes: 401 not logged in, 403 forbidden, 404, 429 rate limited, 500.

## Constants (use these exact strings)

```
BOOKING_STATUSES = ["New Request","Contacted","Quote Sent","Awaiting Confirmation","Deposit Received","Booked","Completed","Cancelled"]
APPLICATION_STATUSES = ["New","In Review","Approved","Declined"]   // breeder and nanny applications
TRANSPORT_METHODS = ["Air","Ground"]
FLIGHT_OPTIONS = ["Standby","Confirmed Ticket"]                      // only when transportMethod = "Air"
ANIMAL_TYPES = ["Dog","Cat","Other"]
```

Default status on creation: bookings `New Request`, applications `New`.

## Public endpoints (no auth, rate limited, honeypot protected)

Spam protection: every body may contain `website_url` (honeypot, hidden field). If it is non-empty the server answers `201` with a fake success and stores nothing. Server also rate-limits to 10 submissions per IP per 15 minutes (429).

### `POST /bookings`
Request:
```json
{
  "customer": { "fullName": "string", "email": "string", "phone": "string" },
  "pets": [
    { "name": "string", "dateOfBirth": "YYYY-MM-DD", "animalType": "Dog|Cat|Other",
      "breed": "string", "weightLbs": 12.5 }
  ],
  "carrier": { "length": 18, "width": 11, "height": 11, "unit": "in" },
  "pickup":  { "airport": "string", "city": "string" },
  "dropoff": { "airport": "string", "city": "string" },
  "preferredTravelDate": "YYYY-MM-DD",
  "dateFlexible": true,
  "transportMethod": "Air|Ground",
  "flightOption": "Standby|Confirmed Ticket",
  "specialInstructions": "string, optional",
  "acknowledgements": { "standbyDisclaimer": true, "paymentTerms": true },
  "website_url": ""
}
```
Rules: `pets` has 1-10 items; the number of pets is `pets.length` (no separate field). `animalType` "Other" may be combined with `breed` free text. `preferredTravelDate` must be today or later. `flightOption` is required if `transportMethod` = "Air" and must be absent/ignored for "Ground". Both acknowledgements must be `true` (for Ground, `standbyDisclaimer` may be false). Carrier dimensions optional; if present all positive numbers. Airport accepts free text (for example "LAX" or "Los Angeles International"); `city` required. `weightLbs` 0.1-300. Phone: at least 7 digits.

Response `201`:
```json
{ "message": "Booking request received", "reference": "POR-7K3Q9M" }
```
`reference` is unique: `POR-` followed by 6 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`.

### `POST /breeders`
```json
{
  "businessName": "string", "contactName": "string", "email": "string", "phone": "string",
  "websiteOrSocial": "string, optional",
  "animalTypes": ["Dog","Cat","Other"],
  "averageTransportVolume": "string (for example '4 pets per month')",
  "pickupLocations": "string",
  "transportFrequency": "string (for example 'Monthly')",
  "notes": "string, optional",
  "website_url": ""
}
```
Response `201`: `{ "message": "Application received", "reference": "BRD-XXXXXX" }`

### `POST /nannies`
```json
{
  "fullName": "string", "email": "string", "phone": "string",
  "homeAirport": "string",
  "travelAvailability": "string",
  "airlineTravelExperience": "string",
  "petHandlingExperience": "string",
  "qualificationsOrReferences": "string",
  "notes": "string, optional",
  "website_url": ""
}
```
Response `201`: `{ "message": "Application received", "reference": "NAN-XXXXXX" }`

### `POST /contact`
```json
{ "name": "string", "email": "string", "message": "string", "website_url": "" }
```
Response `201`: `{ "message": "Message received" }`. Stored in a `contactmessages` collection.

### `GET /health`
`200 { "status": "ok", "db": "connected" }`

## Admin endpoints (JWT, `Authorization: Bearer <token>`)

### `POST /admin/login`
`{ "email": "string", "password": "string" }` -> `200 { "token": "jwt", "admin": { "id": "...", "email": "...", "name": "...", "role": "admin" } }`. Wrong credentials: `401 { "message": "Invalid email or password" }`. Login is rate limited (5 failures per 15 minutes per IP and email -> 429). Token lifetime 8h.

### `GET /admin/me`
`200 { "admin": { ... } }`

### `GET /admin/stats`
```json
{
  "counts": { "bookings": 0, "breeders": 0, "nannies": 0 },
  "bookingsByStatus": { "New Request": 0, "Contacted": 0, "...": 0 },
  "newThisWeek": { "bookings": 0, "breeders": 0, "nannies": 0 },
  "recentActivity": [
    { "type": "booking|breeder|nanny", "id": "...", "reference": "POR-...", "title": "Jane Doe: Luna", "status": "New Request", "createdAt": "ISO" }
  ],
  "upcomingDeliveries": [
    { "id": "...", "reference": "POR-...", "customerName": "...", "petNames": ["Luna"], "preferredTravelDate": "ISO",
      "route": "LAX Los Angeles -> JFK New York", "status": "Booked" }
  ]
}
```
`recentActivity`: latest 10 across all three types. `upcomingDeliveries`: bookings with status in Booked, Deposit Received, Awaiting Confirmation and travel date within the next 30 days, ordered by date, max 10.

### Bookings
- `GET /admin/bookings?search=&status=&transportMethod=&flightOption=&from=&to=&page=1&limit=20&sort=-createdAt`
  - `search` matches reference, customer name, email, phone, pet names, pickup/dropoff city and airport (case-insensitive, partial).
  - Response `{ "items": [Booking], "page": 1, "limit": 20, "total": 0, "totalPages": 0 }`
- `GET /admin/bookings/:id` -> `Booking`
- `PATCH /admin/bookings/:id` body may contain `status` (one of BOOKING_STATUSES), `depositReceived` (boolean), `adminNotes` (string). Setting `status` to `Deposit Received` also sets `depositReceived = true` and `depositReceivedAt`. Appends to `statusHistory`. Returns the updated `Booking`.
- `GET /admin/bookings/export.csv`, `/admin/breeders/export.csv`, `/admin/nannies/export.csv` (same filters as the list, no paging, max 10,000 rows) -> `text/csv` attachment. Cells starting with `= + - @` are prefixed with `'` to block spreadsheet formula injection.
- `GET /admin/photos/:id` (admin only) -> the pet photo (`image/jpeg|png|webp`). A booking's `pets[].photoUrl` is `/admin/photos/<id>` or null.

`Booking` (as returned):
```json
{
  "id": "mongo id", "reference": "POR-7K3Q9M",
  "customer": { "fullName": "", "email": "", "phone": "" },
  "pets": [ { "name": "", "dateOfBirth": "ISO", "animalType": "Dog", "breed": "", "weightLbs": 0, "photoUrl": null } ],
  "carrier": { "length": 0, "width": 0, "height": 0, "unit": "in" },
  "pickup": { "airport": "", "city": "" }, "dropoff": { "airport": "", "city": "" },
  "preferredTravelDate": "ISO", "dateFlexible": true,
  "transportMethod": "Air", "flightOption": "Standby",
  "specialInstructions": "",
  "acknowledgements": { "standbyDisclaimer": true, "paymentTerms": true, "acceptedAt": "ISO" },
  "status": "New Request",
  "statusHistory": [ { "status": "New Request", "changedAt": "ISO", "changedBy": null } ],
  "depositReceived": false, "depositReceivedAt": null,
  "passportIssuedAt": null,
  "adminNotes": "",
  "createdAt": "ISO", "updatedAt": "ISO"
}
```

### Breeder and nanny applications
- `GET /admin/breeders` and `GET /admin/nannies`: same query style (`search`, `status`, `page`, `limit`, `sort`), same paged response shape.
- `GET /admin/breeders/:id`, `GET /admin/nannies/:id`
- `PATCH /admin/breeders/:id`, `PATCH /admin/nannies/:id` body: `status` (APPLICATION_STATUSES) and/or `adminNotes`.
- Objects use the same field names as the submit bodies plus `id`, `reference`, `status`, `adminNotes`, `createdAt`, `updatedAt`.

## Environment variables (server)

`PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `ADMIN_URL`, `ADMIN_NOTIFY_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`. Email alerts are sent only if SMTP is configured; otherwise log a line and continue (never fail the request because of email).


## Addendum (Dec 26): pet photos and customer confirmation

- `POST /bookings`: each pet may include `photo`, a data URL (`data:image/jpeg|png|webp;base64,...`), max 600 KB decoded. The website shrinks photos to about 900 px before sending. File signature is checked. Error key: `pets.0.photo`. This route accepts bodies up to 8 MB; other routes stay at 100 KB.
- After a booking is saved, two emails are sent (never blocking the response): the alert to `ADMIN_NOTIFY_EMAIL`, and a confirmation with the booking reference to the customer, sent from `MAIL_FROM` (reply-to is the admin address).

## Addendum (Dec 27): carrier and weight policy, site content, reviews, account

**Business email** is `petsontherunway@yahoo.com` (with an "s"). Booking alerts go there. Outgoing mail is sent from `petsontherunwaybooking@yahoo.com`.

### Pets: weight policy
- Pets 30 lbs and under are accepted. A pet over 30 lbs is considered only if it is a service animal.
- `pets[].serviceAnimal` (boolean, default false) is stored and returned. If `weightLbs > 30` and `serviceAnimal !== true`, the API returns 400 with `errors["pets.N.serviceAnimal"] = "Pets over 30 lbs can be considered only if they qualify as a service animal"`.
- `POST /bookings` 201 response also carries `confirmationEmail: boolean`: true only when outgoing email is configured on the server (so the website can say honestly whether a confirmation email is on its way).

### Pets: optional passport details
- `pets[].sex` (`"Male"`, `"Female"`, `"Unknown"` or empty), `pets[].color` (max 60 chars) and `pets[].microchipNumber` (max 40 chars; letters, digits, spaces and dashes only) are all optional, stored and returned, and added to the bookings CSV. Error keys: `pets.N.sex`, `pets.N.color`, `pets.N.microchipNumber`.

### Public content (no auth)
- `GET /content` ->
  `{ contact: {email, phone, address, hours} | null, privacy: {title, body, updatedAt} | null, terms: {title, body, updatedAt} | null, faqs: [{id, question, answer}] | null, reviews: [{id, firstName, petName, text, photoUrl}] }`
  A `null` means "no override saved; the website uses its built-in text". `faqs` and `reviews` list only published items, in `order`. `photoUrl` is an API-relative path, e.g. `/reviews/<id>/photo`.
- `GET /reviews/:id/photo` (public) -> image of a published review.
- `body` text format: plain text only (never HTML). Blank line = new paragraph. A line starting with `## ` is a heading, `- ` lines are bullet items. The website renders it safely.

### Admin: content management (JWT)
- `GET /admin/content/:key` and `PUT /admin/content/:key`, key in `contact | privacy | terms`. GET returns the saved value, or the built-in default (so the editor is never empty). PUT body: contact `{email, phone, address, hours}` (email required and valid, others optional, max 300 chars); privacy/terms `{title, body}` (title max 150, body max 40000).
- `GET /admin/faqs` (auto-fills from the built-in FAQ the first time it is empty), `POST /admin/faqs`, `PATCH /admin/faqs/:id`, `DELETE /admin/faqs/:id`. Fields: `question` (max 300), `answer` (max 3000), `published` (bool), `order` (number). `POST /admin/faqs/reorder` body `{ids: [..]}` sets the order.
- `GET /admin/reviews`, `POST /admin/reviews`, `PATCH /admin/reviews/:id`, `DELETE /admin/reviews/:id`. Fields: `firstName` (required, max 60), `petName` (optional, max 60), `text` (required, max 1500), `published` (bool, default true), `photo` (data URL jpeg/png/webp, max 600 KB decoded, same checks as pet photos; on PATCH `photo: null` removes it, omitted keeps it). Responses carry `photoUrl` (`/reviews/<id>/photo` or null).
- `GET /admin/reviews/:id/photo` is not needed: the public photo route serves published reviews, and admin lists return `photoUrl` for all (the admin loads unpublished photos through `GET /admin/reviews/:id/photo`, JWT required).

### Admin: account
- `POST /admin/change-password` body `{currentPassword, newPassword}` (new at least 10 chars, different from current). 200 `{message}`; 400 with `errors.currentPassword` if the current password is wrong.

## Addendum: Pet Traveler Passports (Dec 29)

- Booking gains `flightNannyName`, `passports[] {petIndex, number, token}`, `passportIssuedAt`, `passportIssuedBy`. Passport number = `<booking reference>-<pet number>`; the token is random and only used in the QR link.
- `POST /api/admin/bookings/:id/passports` body `{ flightNannyName (required, max 80), sendEmail (default true) }`. Needs `depositReceived` (else 400). Issues one passport per pet, keeps existing numbers/tokens when called again (regenerate), emails one message with one PDF per pet. Returns the booking plus `passportEmail`: `sent | not-sent | skipped`.
- `GET /api/admin/bookings/:id/passports/:n/pdf` (n = pet number, from 1): the PDF for one pet (cover page + open passport page). Admin only.
- `GET /api/passports/:token` (public, rate limited): `{ valid, passportNumber, petName, animalType, route{from,to}, travelDate, transportMethod, issuedAt }`. Never returns owner contact details. `valid` is false when the booking is Cancelled. 404 for unknown tokens.
- Website page `/verify/:token` shows that response (the QR code opens it). Env: `SITE_URL` (QR base address, defaults to the first `CLIENT_URL`), `PASSPORT_USDA_LINE` (credential wording; when empty the passport omits the USDA claim).

Update (Dec 31): `POST /api/admin/bookings/:id/passports` also accepts `petNumber` (1-based) to regenerate and email only that pet's passport. The PDF has three portrait pages (cover with the official logo, details page, stamps page) so it reads well on phones. The disclaimer is now: "This is a company-issued pet travel record from Pets on the Runway LLC. It is not an official government document or an airline ticket, and it does not replace official travel or veterinary documents." No USDA claim is printed unless `PASSPORT_USDA_LINE` is set.

Update (Dec 31, later): `GET /api/passports/:token` also returns `bookingStatus` (`Confirmed | Completed | Cancelled | Pending`); `valid` is true only when the deposit is received and the booking is not cancelled. Booking gains `passportEmail {status: sent|failed, at, to}`; a failed passport email also sends an alert email to the admin address and shows a red notice in the booking.

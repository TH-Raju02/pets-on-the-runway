# Scope update: client messages of Dec 23 (after the user journey)

Internal document. Source: `requirements/Fiverr _ Inbox (2).png`, `requirements/images/` (11 photos). Our last message in the chat is "I shared your messages with my team", so **no scope decision has been communicated to the client yet.**

## Answers the client gave to the 8 questions

| Question | Answer |
|---|---|
| Colors | Sky blue primary, complementary colors matching the logo |
| Photos | Sent 11 real photos (airport handovers, pets in carriers). Stock photos are fine temporarily |
| Website text | We write first drafts of About Us and Services |
| Application questions | Use his lists below and suggest extra ones for approval |
| Notification email | `petsontherunway@yahoo.com` (verify spelling with the client) |
| Domain and hosting | Wants both registered under his control; will share details through a secure method |
| Logo | Not answered yet. The carrier logo ("PETS ON THE RUNWAY") is used as the working logo |
| Contact details | Only the email above; no phone or address yet |

## Booking statuses: CHANGED (latest message wins)

The client's last list replaces the six statuses in the Fiverr order:

`New Request → Contacted → Quote Sent → Awaiting Confirmation → Deposit Received → Booked → Completed` (and `Cancelled`)

(An earlier message of 6:52 PM listed the same without *Deposit Received*; the 7:38 PM list is the final one.) Application statuses are still unspecified (assumed: New, In Review, Approved, Declined).

## New requests, and how we treat them

| # | Request | Effort | Plan |
|---|---|---|---|
| 1 | Expanded booking form: number of pets, per-pet name / date of birth / breed / animal type / weight, carrier dimensions, pickup and drop-off airport and city, date flexibility, special instructions | Small | **Milestone 1** |
| 2 | Transportation method (Air with flight nanny, or Ground with driver) and flight option (Standby, or Confirmed ticket, subject to availability and extra quote) | Small | **Milestone 1** (form fields and admin display) |
| 3 | Acknowledgment checkboxes: standby disclaimer (no guaranteed flight or delivery time) and payment terms | Small | **Milestone 1** |
| 4 | Payment terms shown on Services, Booking and FAQ: $250 nonrefundable deposit per breeder booking regardless of pet count, balance due at destination to the flight nanny | Content | **Milestone 1** (text only, no online payment) |
| 5 | FAQ with 19 expandable questions and answers (text supplied by the client) | Small | **Milestone 1** (added as `/faq`; the client also wants it linked from Services) |
| 6 | Breeder form fields: business name, contact info, website/social, animal types, average transport volume, pickup locations, frequency | Small | Fields done in the API now; page UI in Milestone 2 |
| 7 | Flight nanny form fields: full name, contact info, home airport, availability, airline travel experience, pet-handling experience, qualifications/references | Small | Same as above |
| 8 | USDA-licensed flight nanny, flying pets since 2023, featured on About and Services (client will give credential details) | Content | **Milestone 1** using the client's wording; get the credential details before launch |
| 9 | Admin sees which transportation method and flight option each customer chose; each booking has a unique reference | Small | **Milestone 1** |
| 10 | Mark deposit as received manually in the dashboard | Small | Field and status in Milestone 1; behavior in Milestone 2 |
| 11 | Pet Traveler Passport: pet photo upload, auto-generated personalized passport (PDF) after deposit is verified, emailed to the customer, admin can view, download and regenerate | **Large** | **Needs a decision.** Not built. See below |
| 12 | Pet photo upload in the booking form | Medium | Depends on item 11 (needs file storage). Not built |
| 13 | Customer email after booking, delivery confirmation, photo/video updates, customer and nanny messaging, pet travel preparation guide, airport pickup and delivery explanation, repeat-breeder shortcut | Mixed | Simple website sections can be Milestone 1 (preparation guide, how pickup and delivery works). Messaging, updates and delivery confirmation are Phase 2 |
| 14 | Future phase: digital boarding passes, nanny assignments, customer accounts, live tracking, messaging, first flight certificates, repeat breeder accounts, iOS and Android apps | Large | **Phase 2**; the backend stays modular |
| 15 | Reference site: petjetpals.com | Design | Used as inspiration (trust, delivery process explained clearly) |

### Decision needed on the Pet Passport (items 11 and 12)

The client explicitly asked whether it can be included "within this agreement" and says he does not want a higher price or a later date. It is not in the Fiverr order and it was a previously excluded kind of feature (file uploads). It needs:
- file upload and storage for pet photos (for example Cloudinary or S3, or storage on the server)
- PDF generation of a designed document
- sending email with attachments to customers (not only alerts to the admin)
- a deposit-verified trigger in the dashboard

Options: (a) quote it separately as an add-on, (b) include a reduced version (customer email with a simple PDF, no photo upload), (c) move it to Phase 2. **Reply to the client in the chat before Milestone 2.** The backend data model keeps `depositReceived`, `passportIssuedAt` and a `photoUrl` field per pet so the passport can be added without rework.

## Content from the client

- The FAQ answers, payment wording, standby disclaimer and flight nanny USDA wording are the client's text. Use it as written.
- The contact email in the FAQ is `petsontherunway@yahoo.com` (public). Use `petsontherunway@yahoo.com` in the site and as the alert address through an environment variable. **Check the spelling with the client.**
- The client's photos show real customers and flight nannies. Confirm the client has permission to use them publicly.
- The passport example image was in the chat but is not in `requirements/images/`. Download it before building the passport.

## Client reply (Dec 24)

- **Logo:** dog and cat logo is the primary one. `logo.png` in `client/public/brand` and `admin/public/brand` now is that file (`logo-option-b.png`); the carrier logo is the spare. The dog and cat logo reads "PET ON THE RUNWAY" (no "s"); confirm that is intended.
- **Email:** CONFIRMED by the operations team: `petsontherunway@yahoo.com` (his reply typed `petsontherunway@yahoo.com`, treated as a typo). Used on the site and as the alert address (`ADMIN_NOTIFY_EMAIL`).
- **USDA wording:** use the agreed wording; the credential details come later.
- **Contact:** email only for now.
- **Pet Traveler Passport:** he wants it, wants individual passports for every pet, photo upload, PDF, automatic customer email after deposit verification, and admin download and regenerate. He asks for the extra cost and timeline **before** proceeding. We have not quoted it yet.
- He asks us to confirm that everything else stays within $700 and 20 days.


## Dec 26 client feedback: status

- Standby / Confirmed Ticket under Air: done (was already built).
- Ground transportation explained and quoted separately: done (info panel on the booking form).
- Pet photo upload per pet: done (optional, stored in MongoDB, visible to admin only).
- Booking reference and confirmation email to the customer: done in code; needs SMTP credentials to send (sending address petsontherunwaybooking@yahoo.com, alerts to petsontherunway@yahoo.com).
- CSV export (bookings, breeders, nannies): done, respects current filters.
- Mobile responsive: checked at 390 px, no horizontal overflow.
- Pet Traveler Passport: still NOT agreed or built; price and timeline to be confirmed separately.


## Dec 27 client feedback: status

- Business email corrected to `petsontherunway@yahoo.com` (with an "s"). Earlier spellings in this file were wrong. Alerts go there; outgoing mail is sent from `petsontherunwaybooking@yahoo.com`. Render `ADMIN_NOTIFY_EMAIL` must be updated to match.
- Homepage sample booking reference removed.
- Booking form: carrier and weight policy shown in a clear panel (30 lbs and under; over 30 lbs only for service animals, with a required confirmation checkbox), weight field per pet.
- "Nothing happened on submit" report: the booking had saved (it is in the database), but the page gave no clear feedback during the slow first request. Fixed: full-screen "sending" notice, 80 second timeout message, success scrolls to the top, honest email wording.
- Admin: bookings appear live (30 second refresh, "New Request" badge and highlight), Site content section (contact details, Privacy Policy, Terms, FAQ, customer reviews with photos), My account (change password).
- Customer reviews with photos: built now (agreed to include within the $200 add-on without changing its timeline; already delivered).
- Pet Traveler Passport: $200, 5 working days after design and field list approval. Proposal in `docs/passport/`. Not built yet.
- Admin credentials: client gets his own admin account (seed script) and changes the password himself on the My account page. He enters the email app password directly in the hosting settings.

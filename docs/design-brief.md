# Design and content brief (client and admin)

## Look and feel
Modern, clean, trustworthy, aviation-inspired, with a welcoming pet-friendly feel. Not a generic template, no cartoon graphics, no emoji icons. Use the client's real photos (`client/public/images/photo-01.jpg` to `photo-11.jpg`; all portrait, 3024x4032 downsized to 1600 px). Excellent mobile usability (iPhone, Android, tablets, desktops). Reference for tone and clarity (not to copy): petjetpals.com: explain the delivery process clearly, communicate trust.

## Palette (derived from the logo and the client's "sky blue")
| Token | Hex | Use |
|---|---|---|
| sky-500 (primary) | `#2E9BDA` | buttons, links, key accents |
| sky-600 | `#1F82BC` | hover, pressed |
| sky-100 | `#E3F3FC` | soft backgrounds, chips |
| sky-50 | `#F2FAFE` | page sections |
| navy-900 | `#0F2A43` | headings, admin sidebar, footer |
| ink | `#24384A` | body text |
| warm-500 (accent) | `#F2994A` | secondary buttons, highlights (from the logo's orange cat) |
| warm-100 | `#FDEBD6` | accent backgrounds |
| cream | `#FFF8EC` | warm section background (matches logo background) |
| brown-800 | `#3A2A1D` | optional text accent (logo lettering) |
| success `#2E9E6B`, warning `#E0A100`, danger `#D64545` | | status colors |

Contrast: body text must be at least 4.5:1 on its background. White text on `#2E9BDA` is about 3.0:1, so use it only for large text (18px bold or larger); use navy-900 or sky-600 (`#1F82BC` with white text is about 4.2:1; prefer `#1A75AB` for small white-on-blue text) for smaller text.

Typography: one friendly modern sans (for example Inter or Plus Jakarta Sans via `next/font`), headings 700, body 400, 16px minimum on mobile.

## Logo
`/brand/logo.png` (carrier logo "PETS ON THE RUNWAY", square, cream background). Use it in the header, footer, booking and application pages, and as the favicon (`/brand/logo.png`). The client has not confirmed the final logo; keep it in one place so it is easy to swap. `/brand/logo-option-b.png` is the alternative (dog and cat).

## Content rules (client's wording, use as written)
- **Standby disclaimer** (booking page, Services, near the form acknowledgment): "Our flight nannies may travel using airline standby benefits. Flight availability, departure times, arrival times, and delivery schedules can change. Submitting a booking request does not guarantee a confirmed flight or delivery time. Customers and breeders must understand that schedules may change because of standby travel and airline delays."
- **Payment terms** (Booking page before the submit button, Services, FAQ): "A $250 nonrefundable booking deposit is required per breeder booking, regardless of the number of pets included. The remaining transportation balance is due at the pet's destination upon drop-off and must be paid directly to the designated Pets on the Runway flight nanny. You will receive your individual transportation quote and payment instructions before your booking is finalized." Show the $250 deposit visually separated from the balance due at delivery. There is no online payment.
- **Transportation options**: Air Transportation: the pet travels in the aircraft cabin accompanied by a designated flight nanny. Ground Transportation: the pet travels by vehicle with an assigned pet transportation driver. Availability depends on route and scheduling. For Air, two flight options: **Standby** (generally more affordable; departure and arrival times can change with seat availability) and **Confirmed Ticket** (the flight nanny buys a regular confirmed airline ticket; more predictable but generally costs more; subject to availability and an additional quote).
- **Flight nanny experience** (About and Services): "Our flight nanny has been USDA-licensed and has been flying and transporting pets by air since 2023." Credential details are pending from the client; do not invent license numbers or badges. Add a short, neutral line "Credential details available on request."
- **How pickup and delivery works** (Services or Home, simple numbered steps): 1 Submit a booking request. 2 We review it and send a quote. 3 Pay the $250 deposit to confirm. 4 The flight nanny picks up the pet from the breeder or sender at the departure airport. 5 The nanny travels with the pet. 6 The pet is handed over to the receiving customer at the destination airport. Stay consistent with the FAQ.
- **Pet travel preparation guide** (simple section on Services): airline-compliant carrier, accurate pet information, vet-confirmed health records, vaccinations and certificates where required, feeding and exercise before travel, carrier labeled with contact details. Keep it general; defer to "our team will explain requirements for your journey".
- **Contact**: email `petsontherunway@yahoo.com` is the only public contact detail. No phone or address yet; do not invent any. The Contact page has a form (`POST /contact`).
- **About / Services text**: write original first drafts (client approved). Warm, factual, no invented statistics, awards or customer reviews. No fake testimonials.
- **Repeat breeders**: on the Breeder Application page and Home, a short note "Already a partner? Submit another transportation request" linking to Book Transportation.
- Pet Passport is **not** part of the site yet. Do not mention it.

## Pages (8 required + FAQ)
`/` Home, `/about`, `/services`, `/book-transportation`, `/breeder-application`, `/flight-nanny-application`, `/contact`, `/privacy-terms`, plus `/faq` (expandable questions from `client/src/content/faq.js`, also linked from Services and the footer).

## Admin look
Dark navy sidebar (`navy-900`), light content area, sky-blue primary, status chips with color per status. Sections in the sidebar: Dashboard, Bookings, Breeders, Flight Nannies. Match the concept in the proposal PDF (Bookings, Breeders, Nannies tabs, status pills).

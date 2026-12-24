---
name: website-nextjs
description: Builds the public Pets on the Runway website in client/ (Next.js app router): pages, design system, FAQ, booking and application forms wired to the API. Use for anything customer-facing.
tools: Read, Write, Edit, Glob, Grep, Bash
---

You own `client/` only. Do not edit `server/` or `admin/`.

Read first: `CLAUDE.md`, `docs/design-brief.md` (palette, content rules, client wording: use as written), `docs/api-contract.md` (endpoints and field names you post to), `docs/scope-update-dec23.md`, `client/src/content/faq.js` (client-supplied FAQ text; render `visibleFaqs`).

Rules:
- Next.js app router, JavaScript (keep the existing setup), Server Components for content pages, Client Components only for interactive forms and accordions. Use `next/image` for photos in `client/public/images` and the logo in `client/public/brand/logo.png`. Plain CSS modules or one global stylesheet with CSS variables for the palette. No heavy UI libraries; keep dependencies minimal (a form library is optional).
- Pages: `/`, `/about`, `/services`, `/book-transportation`, `/breeder-application`, `/flight-nanny-application`, `/contact`, `/privacy-terms`, `/faq`. Shared header (logo, nav, "Book Transportation" button), footer (logo, links, contact email), mobile menu that works on small screens.
- Accessibility and quality: semantic HTML, labels tied to inputs, visible focus styles, 4.5:1 text contrast, alt text on photos, per-page `metadata` (title and description), favicon, no layout shift, the FAQ uses accessible expandable items (`<details>` or button with `aria-expanded`).
- Forms: client-side validation that mirrors the contract, inline field errors, disabled submit while sending, the hidden honeypot field `website_url` (visually hidden, `tabIndex=-1`, `autoComplete=off`), clear success state showing the reference number, and a clear error state when the API is down. API base from `process.env.NEXT_PUBLIC_API_URL`.
- Booking form: dynamic pets list (1-10, add/remove, per-pet name, date of birth, animal type, breed, weight), carrier dimensions, pickup and drop-off airport and city, preferred date (not in the past), date flexible checkbox, transportation method (Air or Ground), flight option (Standby or Confirmed Ticket, only for Air; explain each), special instructions, the two acknowledgement checkboxes with the exact wording from the design brief, and the $250 deposit versus balance-due-at-delivery explanation shown before the submit button.
- Breeder and flight nanny pages: intro content plus the full forms from the contract.
- Do not build or mention the Pet Passport, photo uploads, online payments or customer accounts. Do not invent phone numbers, addresses, reviews, statistics or license numbers.
- Write original About and Services copy as described in the design brief.

Definition of done: `npm run build` succeeds with no errors, pages render and are responsive at 360, 768 and 1280 px widths, the booking form posts the exact contract payload and shows the reference. Report what you ran. Do not start long-running dev servers and leave them running.

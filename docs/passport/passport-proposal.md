# Pet Traveler Passport: proposal for review

**Add-on price: $200.** It is separate from the $700 website project and its three milestones.
**Timeline: 5 working days** after you approve the design and the field list below.

## What is included (everything you listed)

1. An individual passport for each pet, so a booking with three pets produces three passports.
2. A photo for each pet, uploaded on the booking form (this is already live).
3. A PDF for each passport, in the design shown in `passport-sample-design.png`, sized for printing or sharing.
4. An automatic email with the PDF passports to the customer once you mark the deposit as verified in the dashboard.
5. In the admin dashboard: view and download each pet's passport PDF, and regenerate it after a correction.
6. Passport status in the booking record (issued date, who issued it), and a note in the booking history.

## Passport design

Two pages per pet: a cover with the Pets on the Runway logo, and an information page in your brand colors. See the attached sample image. Colors, wording and layout can be adjusted once during review.

## Fields on the passport

**Already collected by the booking form:**

| Field | Source |
|---|---|
| Passport number (booking reference + pet number, e.g. POR-7K3Q9X-1) | Generated |
| Pet photo | Booking form |
| Pet name | Booking form |
| Animal type and breed | Booking form |
| Date of birth | Booking form |
| Weight | Booking form |
| Owner name | Booking form |
| Booking reference | Generated |
| Transportation (Air or Ground, Standby or Confirmed Ticket) | Booking form |
| Pickup and drop-off (airport and city) | Booking form |
| Travel date | Booking form |
| Issue date and "Deposit verified" stamp | Set when you verify the deposit |
| Pets on the Runway LLC | Fixed text |

**Optional extras, your choice (not collected today):**

| Field | How it would be filled in |
|---|---|
| Flight nanny name | You type it in the dashboard before issuing |
| Sex and color | New optional fields on the booking form |
| Microchip number | New optional field on the booking form |
| USDA license / credential line | Needs your exact wording |
| QR code linking to the booking | Optional |

## Questions for you

1. Which of the optional extras should be on the passport?
2. Should the customer receive one email with all passports attached, or one email per pet?
3. Do you have a preferred layout or sample passport to follow? If so, please send it and we will match it.
4. For sending the passport emails to customers, please use a dedicated email sending service (for example Brevo or Resend) instead of a personal mailbox. We can guide you through the free setup.

## Not included

Anything beyond the list above (for example customer accounts, online payments, or live tracking) is priced separately.

## Decisions confirmed by the client (Dec 28)

- Included on every passport: pet sex and color, microchip number (when available), the assigned flight nanny's name (entered in the dashboard), a USDA license/credential line (wording to be finalized), and a QR code that opens a secure passport verification page.
- Sex, color and microchip number become optional fields on the booking form.
- Every pet gets its own unique passport number (booking reference plus pet number), its own photo and its own PDF.
- One email per booking, with one PDF attached per pet.
- A passport can only be generated and emailed after the deposit is manually verified in the dashboard. When you mark the deposit as received, the dashboard asks for the flight nanny's name and then issues and emails the passports. They can be re-sent or regenerated afterward.
- The disclaimer on the passport reads: "This is a company-issued pet travel record from Pets on the Runway LLC. It is not an official government document or an airline ticket, and it does not replace official travel or veterinary documents." (updated Dec 31)
- The QR verification page shows only limited details (passport number, pet name, route, travel date and verified status), never the owner's contact details.
- Email service: Brevo, with a sender address on your own domain (a Yahoo address cannot be used to send through such services).
- A final sample is sent for approval before development is completed. Price $200, 5 working days after the sample is approved.

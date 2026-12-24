# Pets on the Runway — User Journey

**Prepared for:** Pets on the Runway LLC
**Date:** December 23, 2026
**Status:** Draft for client review. No development starts until you approve this document.

---

## 1. Purpose of this document

This document explains, step by step, how every person will use your website and dashboard. It covers the pet owner, the breeder, the flight nanny, and you as the administrator. Please read it and tell us:

- what is correct,
- what is missing,
- what you would like to change.

Once you approve it, we use it as the reference for building and testing every milestone.

---

## 2. Who uses the system

| Who | What they want | Where they go |
|---|---|---|
| **Pet owner (customer)** | Request safe transport for a dog, cat, service animal or other small pet | Public website → *Book Transportation* |
| **Breeder** | Partner with you and have pets transported | Public website → *Breeder Application* |
| **Flight nanny** | Apply to travel with and deliver pets | Public website → *Flight Nanny Application* |
| **Administrator (you)** | Receive, review and manage every request and application | Secure admin dashboard |

The three public visitors do **not** need accounts. They fill in a form and submit. Only the administrator logs in.

---

## 3. The big picture

```
Visitor opens website
        │
        ▼
Fills in a form (booking / breeder / flight nanny)
        │
        ▼
Information is checked and saved securely
        │
        ▼
You receive an email alert
        │
        ▼
You log in to the dashboard and manage it
```

---

## 4. Website pages (8 pages plus FAQ)

1. **Home** — what you do, why customers can trust you, clear buttons to *Book Transportation*, *Become a Breeder Partner* and *Become a Flight Nanny*.
2. **About Us** — your story, your mission and your commitment to animal safety.
3. **Services** — pet transportation, flight nanny service, breeder partnerships, and the types of animals you transport.
4. **Book Transportation** — the customer booking form.
5. **Breeder Application** — the breeder form.
6. **Flight Nanny Application** — the flight nanny form.
7. **Contact Us** — how to reach you.
8. **Privacy Policy & Terms and Conditions** — legal information.
9. **FAQ** — your 19 questions and answers, in an expandable layout.

**Look and feel:** modern, clean, trustworthy and aviation-inspired, with a welcoming pet-friendly atmosphere. Your logo appears in the header, navigation, footer, form pages and browser tab icon. Real professional photographs are used (pets, airlines, pet carriers, flight nannies) — no cartoon graphics and no generic template look. Sky blue is the main brand colour. The site works well on iPhone, Android, tablets and computers.

---

## 5. Journey A — Pet owner books transportation

**Goal:** "I need my pet moved safely to another city."

| Step | What the customer does | What the system does |
|---|---|---|
| 1 | Arrives on the Home page (search, link or social media) and reads about your service | Shows trust information, photos and a clear *Book Transportation* button |
| 2 | Clicks **Book Transportation** | Opens the booking form |
| 3 | Enters **their contact details** — full name, email, phone | Checks the fields as they type |
| 4 | Adds **each pet** (1 or more) — name, date of birth, animal type, breed, weight | Checks the fields |
| 5 | Enters the **approximate carrier size** | — |
| 6 | Enters the **pickup** and **drop-off** airport and city | Checks the fields |
| 7 | Chooses the **preferred travel date** and whether it is **flexible** | Does not allow past dates |
| 8 | Chooses **Air** (in the cabin with a flight nanny) or **Ground** (by vehicle with a driver). For Air, chooses **Standby** or **Confirmed Ticket** | Explains each option; the confirmed ticket needs an extra quote |
| 9 | Adds **special instructions** (medical needs, temperament, feeding, etc.) | — |
| 10 | Reads the **payment terms** ($250 nonrefundable deposit now, balance paid to the flight nanny at the destination) and the **standby travel notice**, and ticks both boxes | Shows the deposit and the balance separately |
| 11 | Presses **Submit request** | Blocks spam, validates everything on the server, saves the booking with status **New Request** and a unique reference number |
| 12 | Sees a **"Thank you — we received your request"** message with the **booking reference** | Shows a confirmation on the screen |
| 13 | — | **You receive an email alert** about the new booking |

**If something is wrong:** the customer sees a clear message next to the field (for example "Please enter a valid email") and nothing is lost from the rest of the form.

---

## 6. Journey B — Breeder applies

**Goal:** "I want to work with Pets on the Runway."

| Step | What the breeder does | What the system does |
|---|---|---|
| 1 | Opens **Breeder Application** from the menu or Home page | Shows the form |
| 2 | Enters **contact information** | Checks the fields |
| 3 | Enters **business / kennel details** | Checks the fields |
| 4 | Enters **pet information** (types, breeds, how many) | Checks the fields |
| 5 | Describes their **transportation needs** | — |
| 6 | Presses **Submit application** | Blocks spam, validates, saves the application |
| 7 | Sees a **"Thank you — we will review your application"** message | — |
| 8 | — | **You receive an email alert** |

---

## 7. Journey C — Flight nanny applies

**Goal:** "I want to travel with pets and earn from it."

| Step | What the applicant does | What the system does |
|---|---|---|
| 1 | Opens **Flight Nanny Application** | Shows the form |
| 2 | Enters **contact information** | Checks the fields |
| 3 | Describes **travel experience** | — |
| 4 | Enters **availability** | — |
| 5 | Answers **general application questions** | — |
| 6 | Presses **Submit application** | Blocks spam, validates, saves the application |
| 7 | Sees a **"Thank you"** message | — |
| 8 | — | **You receive an email alert** |

The exact questions on the breeder and flight nanny forms will be finalised with you (see section 10).

---

## 8. Journey D — You manage everything in the admin dashboard

**Goal:** "I want one place to see and run the whole business."

### 8.1 Logging in
1. You open the admin address and enter your **email and password**.
2. The system checks them securely and opens the dashboard. Wrong details show an error. Nobody else can reach any customer data.
3. You can log out at any time.

### 8.2 Dashboard home
- **Summary numbers:** new bookings, open applications, bookings by status.
- **Recent activity:** the latest bookings and applications.
- **Upcoming deliveries:** bookings with the nearest travel dates.

### 8.3 Bookings
- A list of all customer bookings, newest first.
- **Search** by customer, pet, location or reference. **Filter** by status and date.
- Open any booking to see the **full record**: customer contact details, every pet, carrier size, pickup and drop-off, requested travel date, whether it is flexible, **which transportation method and flight option the customer chose**, special instructions and the status history.
- **Change the status** of a booking. The eight statuses are:

```
New Request → Contacted → Quote Sent → Awaiting Confirmation
   → Deposit Received → Booked → Completed
                  (or Cancelled at any point)
```
- When you receive the $250 deposit, press **Mark deposit received** and the booking moves to *Deposit Received*.

### 8.4 Breeder applications
- A separate list with search and filters.
- Open an application to see every answer.
- Update its status (*New → In Review → Approved / Declined*).

### 8.5 Flight nanny applications
- A separate list with search and filters.
- Open an application to see every answer.
- Update its status in the same way.

### 8.6 Customers, breeders and nannies
- View the information of each customer, breeder and flight nanny in one place.

### 8.7 Export
- Download bookings and applications as a **CSV file** (opens in Excel or Google Sheets) for your records.

### 8.8 On a phone
- The dashboard also works on a mobile phone, so you can check requests while travelling.

---

## 9. Notifications, security and safety

**Email alerts**
- Every new booking, breeder application and flight nanny application triggers an automatic email to you.

**Protection of customer data**
- Encrypted connection (HTTPS).
- Passwords are stored securely (hashed), never in plain text.
- Only the administrator can see customer information.
- Every form is checked on the server, with spam protection.
- Secret keys are stored safely and never in the website code.
- Daily database backups with 7-day retention, subject to the database plan you choose. You can restore from them.

---

## 10. What we need from you

- Your **logo** (received) and confirmation of which version is final.
- **Brand colours** (received so far: sky blue).
- **Real photographs** (pets, airlines, carriers, flight nannies).
- **Business text** for About, Services, Contact, Privacy Policy and Terms.
- **The questions** you want on the breeder form and the flight nanny form.
- **Accounts** registered in your business name and email: domain, hosting, MongoDB database, GitHub, email service.
- **Feedback on each preview within 1–2 days** to keep the 20-day schedule.

---

## 11. Milestones and what you can test

| # | Milestone | Days | Price | What you can test to approve it |
|---|---|---|---|---|
| 1 | Design & core build | 1–10 (by Jan 2) | $300 | Design, all pages, and a **test booking saved and visible to the administrator** |
| 2 | Forms, dashboard & alerts | 11–17 | $300 | **All three forms work end to end**, admin login, search, filters, statuses, CSV export, email alerts |
| 3 | Testing, launch & handover | 18–20 | $100 | **Site is live on your domain**, tested on phone and computer, handover is complete |

After handover you receive 30 days of free bug fixing and support.

---

## 12. What you receive at the end

- Live website on your domain and hosting.
- Admin dashboard with your own secure login.
- Complete source code in a GitHub repository under your account.
- Database under your control.
- Documentation (setup, deployment and an admin guide) and a handover walkthrough.
- A backend built so that a mobile app can be added later without rebuilding.

---

## 13. Not included in this project

These can be quoted separately in a future phase:

- Mobile app
- Pet Traveler Passport (pet photo upload, passport PDF and emailing it) — to be confirmed separately
- Online payments
- Live shipment tracking
- Customer accounts and logins
- Driver management
- Domain and hosting costs, and any paid database, email, SMS or map services
- Writing the content, creating a logo, or paid photography

---

## 14. Your approval

Please reply with either **"Approved"** or a list of changes. Development starts after your approval.

Client: ______________________  Date: ____________

Seller: ______________________  Date: ____________

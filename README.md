# Pets on the Runway

Custom website, booking system and admin dashboard for nationwide pet transportation and flight nanny services.

| Folder | What | Stack |
|---|---|---|
| `client/` | Public website (8 pages, 3 forms) | Next.js |
| `admin/` | Admin dashboard | React (Vite) |
| `server/` | REST API | Node.js, Express, MongoDB |
| `docs/` | User journey, client questions, checklist | Markdown |
| `requirements/` | Original client requirements | PDF, screenshots, logos |

## Run locally (after `npm install` in each folder)

```
cd server && cp .env.example .env && npm run dev   # http://localhost:5000
cd client && npm run dev                           # http://localhost:3000
cd admin  && npm run dev                           # http://localhost:5173
```

Status: setup only. Development starts after the client approves `docs/user-journey.md`.

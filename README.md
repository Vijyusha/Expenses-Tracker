# Expenses Tracker — Expense & Income Tracker

Full-stack expense tracker built with the exact stack: **EJS + HTML + CSS (frontend), Express.js (backend), MongoDB (database)**.

Feature set matches [ivyhungtw/expense-tracker](https://github.com/ivyhungtw/expense-tracker), rebuilt from scratch with modern syntax (Mongoose 8 async/await, EJS instead of Handlebars, no deprecated packages).

## Features

- Register with name/email/password (bcrypt-hashed, never stored raw)
- Log in / log out with Passport.js (local strategy, session cookies stored in MongoDB)
- Each user sees **only their own** records (ownership check on every query)
- Add / edit / delete expenses **and** incomes
- Ledger strip: total income, total expense, balance — recalculated for the current filter
- Filter by type, category, and month
- Dashboard: monthly income-vs-expense bar chart, category breakdown doughnut, category totals table (all via MongoDB aggregation pipelines)
- Monthly budget: set it on the dashboard, see spent vs remaining as a doughnut
- Seed script with a demo user and 3 months of realistic data
- Flash messages, 404 page, central error handler

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Create your .env
cp .env.example .env        # then edit values (Windows: copy .env.example .env)

# 3. Make sure MongoDB is running
#    Local: install MongoDB Community Server, service usually auto-starts
#    Or: use a free MongoDB Atlas cluster and paste its URI in .env

# 4. Seed demo data (optional but recommended first time)
npm run seed

# 5. Run in dev mode (auto-restarts on save)
npm run dev
```

Open http://localhost:3000 → log in with `user1@example.com` / `12345678`.

## Project structure

```
├── app.js                  # entry point: DB, view engine, middleware, routes
├── config/passport.js      # login strategy (email+password → session)
├── middleware/auth.js      # route guards (ensureAuthenticated)
├── models/                 # Mongoose schemas: User, Category, Record
├── routes/                 # URL → controller mapping
├── controllers/            # the actual logic per route
├── views/                  # EJS templates
│   ├── layouts/boilerplate.ejs   # single wrapper (navbar, <head>, footer)
│   ├── partials/                 # navbar, flash messages
│   ├── users/                    # login, register
│   ├── records/                  # index (list+filters), new, edit
│   └── dashboard.ejs             # charts + budget
├── public/                 # static: css/style.css, js/dashboard.js
└── utils/                  # catchAsync helper, seeder script
```

**Request flow:** browser → `routes/` picks the controller → `controllers/` queries `models/` → result passed into a `views/*.ejs` template → HTML sent back.

## How this differs from the Handlebars reference repo

| Concern | ivyhungtw repo (Handlebars) | This project (EJS) |
|---|---|---|
| View engine | `express-handlebars` | `ejs` + `ejs-mate` |
| Layout | built-in `main.handlebars` | `<% layout('layouts/boilerplate') %>` per page |
| Print value | `{{ name }}` | `<%= name %>` |
| Loop | `{{#each records}}` | `<% records.forEach(r => { %>` |
| Logic | registered "helpers" | plain JavaScript inline |
| Mongoose | v5, callback style | v8, async/await |
| Sessions | memory (lost on restart) | `connect-mongo` (persist in DB) |
| OAuth | Facebook/Google | skipped on purpose (add later if wanted) |

## Deploying (free)

1. Create a free **MongoDB Atlas** cluster → get the connection string → allow access from anywhere (0.0.0.0/0) in Network Access.
2. Push this project to GitHub.
3. On **Render**: New → Web Service → connect the repo.
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `MONGODB_URI`, `SESSION_SECRET`
4. Deploy, then run the seed once locally against the Atlas URI (or register a fresh account on the live site).

## Interview talking points (learn these cold)

1. **How do you stop user A from seeing user B's data?** Every query filters by `user: req.user._id`; edit/update/delete use `findOne({ _id, user })` so a foreign id matches nothing.
2. **Sessions vs JWT?** This app uses server-side sessions: the cookie holds only a session id; user data lives server-side (in Mongo via connect-mongo). JWT puts signed claims in the token itself — better for APIs/mobile, but logout/revocation is harder.
3. **Why bcrypt?** Slow, salted hashing → leaked DB ≠ leaked passwords. We store only the hash and `compare()` at login.
4. **What's middleware?** Functions that run in order on each request (session → flash → passport → locals → route). `ensureAuthenticated` is custom middleware that short-circuits to the login page.
5. **Aggregation pipeline?** Dashboard uses `$match` (this user) → `$group` (sum by category / by month) → `$lookup` (join category names) → `$sort`. Also: aggregate() doesn't auto-cast strings to ObjectId — cast `req.user._id` manually.
6. **Why method-override?** HTML forms only send GET/POST; `?_method=PUT` lets us keep RESTful routes.

## Roadmap / extensions (in resume-value order)

- [ ] **Group expense splitting** with min-cash-flow settlement (who owes whom, minimum transactions) — turns this into a Splitwise-lite with a real algorithm to discuss
- [ ] CSV/Excel export of filtered records
- [ ] Pagination on the records list
- [ ] Google OAuth login
- [ ] Recurring records (rent, subscriptions)

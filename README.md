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


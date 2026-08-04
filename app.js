// ============================================================
//  app.js — entry point
//  Flow: request → routes/ → controllers/ → models/ → views/
// ============================================================
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const path = require('path')
const ejsMate = require('ejs-mate')
const session = require('express-session')
const MongoStore = require('connect-mongo')
const flash = require('connect-flash')
const methodOverride = require('method-override')
const passport = require('passport')

const routes = require('./routes')

const app = express()
const PORT = process.env.PORT || 3000
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expense-tracker'

// ---------- 1. Database ----------
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message)
    process.exit(1)
  })

// ---------- 2. View engine: EJS + ejs-mate (layout support) ----------
// ejs-mate lets every page declare <% layout('layouts/boilerplate') %>
// so the navbar/footer live in ONE file (same job Handlebars layouts do).
app.engine('ejs', ejsMate)
app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

// ---------- 3. Middleware ----------
app.use(express.urlencoded({ extended: true })) // parse form bodies
app.use(methodOverride('_method'))              // allow PUT/DELETE from HTML forms
app.use(express.static(path.join(__dirname, 'public'))) // css / js / images

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGODB_URI }), // sessions survive restarts
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 } // 7 days
  })
)

app.use(flash())

// Passport (login sessions)
require('./config/passport')(passport)
app.use(passport.initialize())
app.use(passport.session())

// Variables available inside EVERY EJS view
app.use((req, res, next) => {
  res.locals.currentUser = req.user            // undefined when logged out
  res.locals.success = req.flash('success')    // array of success messages
  res.locals.error = req.flash('error')        // array of error messages
  next()
})

// ---------- 4. Routes ----------
app.use(routes)

// ---------- 5. 404 + error handler ----------
app.use((req, res) => {
  res.status(404).render('404')
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).render('error', { err })
})

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
)

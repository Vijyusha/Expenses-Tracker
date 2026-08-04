const bcrypt = require('bcryptjs')
const User = require('../models/User')
const catchAsync = require('../utils/catchAsync')

// GET /users/register
exports.showRegister = (req, res) => res.render('users/register')

// POST /users/register
exports.register = catchAsync(async (req, res) => {
  const name = (req.body.name || '').trim()
  const email = (req.body.email || '').trim().toLowerCase()
  const { password, confirmPassword } = req.body

  // --- server-side validation ---
  const errors = []
  if (!name || !email || !password || !confirmPassword)
    errors.push('All fields are required.')
  if (password && password !== confirmPassword)
    errors.push('Passwords do not match.')
  if (password && password.length < 8)
    errors.push('Password must be at least 8 characters.')

  if (errors.length) {
    errors.forEach(msg => req.flash('error', msg))
    return res.redirect('/users/register')
  }

  const existing = await User.findOne({ email })
  if (existing) {
    req.flash('error', 'This email is already registered — try logging in.')
    return res.redirect('/users/login')
  }

  // Never store the raw password. bcrypt with 10 salt rounds.
  const hashed = await bcrypt.hash(password, 10)
  await User.create({ name, email, password: hashed })

  req.flash('success', 'Account created! You can log in now.')
  res.redirect('/users/login')
})

// GET /users/login
exports.showLogin = (req, res) => res.render('users/login')

// POST /users/logout
exports.logout = (req, res, next) => {
  req.logout(err => {
    if (err) return next(err)
    req.flash('success', 'Logged out. See you!')
    res.redirect('/users/login')
  })
}

// POST /users/budget — set/update monthly budget (used on dashboard)
exports.updateBudget = catchAsync(async (req, res) => {
  const budget = Math.max(0, Number(req.body.budget) || 0)
  await User.findByIdAndUpdate(req.user._id, { budget })
  req.flash('success', 'Monthly budget updated.')
  res.redirect('/dashboard')
})

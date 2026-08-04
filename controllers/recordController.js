const mongoose = require('mongoose')
const Record = require('../models/Record')
const Category = require('../models/Category')
const catchAsync = require('../utils/catchAsync')

const badId = id => !mongoose.isValidObjectId(id)

// GET /records?type=expense|income&category=<id>&month=YYYY-MM
exports.list = catchAsync(async (req, res) => {
  const { category = '', month = '', type = '' } = req.query

  // --- build the Mongo filter from query params ---
  // KEY LINE: user: req.user._id → users can ONLY ever see their own data.
  const filter = { user: req.user._id }
  if (type === 'expense' || type === 'income') filter.type = type
  if (category && mongoose.isValidObjectId(category)) filter.category = category
  if (/^\d{4}-\d{2}$/.test(month)) {
    const [y, m] = month.split('-').map(Number)
    filter.date = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) }
  }

  const records = await Record.find(filter)
    .populate('category') // swap category ObjectId for the full category doc
    .sort({ date: -1 })
    .lean()

  // Totals for the ledger strip (computed over the CURRENT filter)
  const totalExpense = records
    .filter(r => r.type === 'expense')
    .reduce((sum, r) => sum + r.amount, 0)
  const totalIncome = records
    .filter(r => r.type === 'income')
    .reduce((sum, r) => sum + r.amount, 0)

  const categories = await Category.find().sort({ type: 1, name: 1 }).lean()

  res.render('records/index', {
    records,
    categories,
    totalExpense,
    totalIncome,
    balance: totalIncome - totalExpense,
    selected: { category, month, type } // keeps dropdowns on chosen values
  })
})

// GET /records/new
exports.newForm = catchAsync(async (req, res) => {
  const categories = await Category.find().sort({ type: 1, name: 1 }).lean()
  res.render('records/new', { categories })
})

// POST /records
exports.create = catchAsync(async (req, res) => {
  const { name, type, amount, date, category } = req.body
  await Record.create({
    name,
    type,
    amount: Number(amount),
    date: date ? new Date(date) : new Date(),
    category,
    user: req.user._id // stamp ownership at creation time
  })
  req.flash('success', 'Record added.')
  res.redirect('/records')
})

// GET /records/:id/edit
exports.editForm = catchAsync(async (req, res) => {
  if (badId(req.params.id)) {
    req.flash('error', 'Record not found.')
    return res.redirect('/records')
  }

  // {_id, user} together = ownership check. Another user's id in the
  // URL simply matches nothing. This is THE interview question.
  const record = await Record.findOne({
    _id: req.params.id,
    user: req.user._id
  }).lean()

  if (!record) {
    req.flash('error', 'Record not found.')
    return res.redirect('/records')
  }

  const categories = await Category.find().sort({ type: 1, name: 1 }).lean()
  res.render('records/edit', { record, categories })
})

// PUT /records/:id
exports.update = catchAsync(async (req, res) => {
  if (badId(req.params.id)) {
    req.flash('error', 'Record not found.')
    return res.redirect('/records')
  }

  const { name, type, amount, date, category } = req.body
  const record = await Record.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id }, // ownership check again
    { name, type, amount: Number(amount), date: new Date(date), category },
    { runValidators: true }
  )

  req.flash(record ? 'success' : 'error', record ? 'Record updated.' : 'Record not found.')
  res.redirect('/records')
})

// DELETE /records/:id
exports.destroy = catchAsync(async (req, res) => {
  if (badId(req.params.id)) {
    req.flash('error', 'Record not found.')
    return res.redirect('/records')
  }

  await Record.findOneAndDelete({ _id: req.params.id, user: req.user._id })
  req.flash('success', 'Record deleted.')
  res.redirect('/records')
})

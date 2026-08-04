const mongoose = require('mongoose')
const Record = require('../models/Record')
const catchAsync = require('../utils/catchAsync')

// GET /dashboard
exports.show = catchAsync(async (req, res) => {
  // In aggregate() Mongoose does NOT auto-cast strings → ObjectId,
  // so we cast the user id manually. Classic gotcha.
  const userId = new mongoose.Types.ObjectId(String(req.user._id))

  // 1️⃣ Spend grouped by category (expenses only)
  const byCategory = await Record.aggregate([
    { $match: { user: userId, type: 'expense' } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    {
      $lookup: {
        from: 'categories', // collection name (lowercase plural)
        localField: '_id',
        foreignField: '_id',
        as: 'category'
      }
    },
    { $unwind: '$category' },
    {
      $project: {
        _id: 0,
        name: '$category.name',
        icon: '$category.icon',
        total: 1
      }
    },
    { $sort: { total: -1 } }
  ])

  // 2️⃣ Month-by-month totals, split by type ("2026-08" style keys)
  const byMonth = await Record.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: {
          month: { $dateToString: { format: '%Y-%m', date: '$date' } },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.month': 1 } }
  ])

  // Reshape into parallel arrays for Chart.js
  const months = [...new Set(byMonth.map(r => r._id.month))]
  const expenseSeries = months.map(
    m => byMonth.find(r => r._id.month === m && r._id.type === 'expense')?.total || 0
  )
  const incomeSeries = months.map(
    m => byMonth.find(r => r._id.month === m && r._id.type === 'income')?.total || 0
  )

  // 3️⃣ This month's spend vs budget
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const spentAgg = await Record.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: monthStart } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ])

  const spentThisMonth = spentAgg[0]?.total || 0
  const budget = req.user.budget || 0
  const remaining = Math.max(budget - spentThisMonth, 0)

  res.render('dashboard', {
    byCategory,
    months,
    expenseSeries,
    incomeSeries,
    budget,
    spentThisMonth,
    remaining
  })
})

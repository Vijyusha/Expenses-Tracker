// ============================================================
//  Seed script — run once with:  npm run seed
//  Wipes users/categories/records, then creates:
//   • demo login  →  user1@example.com / 12345678
//   • 9 categories
//   • ~3 months of realistic records
// ============================================================
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const User = require('../models/User')
const Category = require('../models/Category')
const Record = require('../models/Record')

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expense-tracker'

const CATEGORIES = [
  { name: 'Food', icon: '🍜', type: 'expense' },
  { name: 'Transportation', icon: '🚌', type: 'expense' },
  { name: 'Entertainment', icon: '🎬', type: 'expense' },
  { name: 'Home', icon: '🏠', type: 'expense' },
  { name: 'Education', icon: '📚', type: 'expense' },
  { name: 'Others', icon: '📦', type: 'expense' },
  { name: 'Stipend', icon: '💰', type: 'income' },
  { name: 'Freelance', icon: '💻', type: 'income' },
  { name: 'Other Income', icon: '🪙', type: 'income' }
]

// Realistic names per expense category
const EXPENSE_NAMES = {
  Food: ['Mess bill', 'Canteen snacks', 'Groceries', 'Dinner out', 'Chai + samosa'],
  Transportation: ['Auto fare', 'Bus pass', 'Train ticket', 'Cab to station'],
  Entertainment: ['Movie night', 'OTT subscription', 'Gaming top-up'],
  Home: ['Hostel supplies', 'Laundry', 'Room essentials'],
  Education: ['Course books', 'Printouts & xerox', 'Online course', 'Exam fee'],
  Others: ['Mobile recharge', 'Haircut', 'Gift', 'Misc']
}

const rand = arr => arr[Math.floor(Math.random() * arr.length)]
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

const seed = async () => {
  await mongoose.connect(MONGODB_URI)
  console.log('Connected. Seeding…')

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Record.deleteMany({})
  ])

  const categories = await Category.insertMany(CATEGORIES)
  const expenseCats = categories.filter(c => c.type === 'expense')
  const stipendCat = categories.find(c => c.name === 'Stipend')

  const password = await bcrypt.hash('12345678', 10)
  const user = await User.create({
    name: 'Demo User',
    email: 'user1@example.com',
    password,
    budget: 8000
  })

  const records = []
  const now = new Date()

  // Last 3 months of data (JS rolls negative months back a year automatically)
  for (let m = 0; m < 3; m++) {
    const year = now.getFullYear()
    const monthIndex = now.getMonth() - m

    // 12 random expenses per month
    for (let i = 0; i < 12; i++) {
      const cat = rand(expenseCats)
      records.push({
        name: rand(EXPENSE_NAMES[cat.name]),
        type: 'expense',
        amount: randInt(60, 1400),
        date: new Date(year, monthIndex, randInt(1, 28)),
        category: cat._id,
        user: user._id
      })
    }

    // 1 income per month
    records.push({
      name: 'Monthly stipend',
      type: 'income',
      amount: 12000,
      date: new Date(year, monthIndex, 1),
      category: stipendCat._id,
      user: user._id
    })
  }

  await Record.insertMany(records)

  console.log('──────────────────────────────────────────')
  console.log(`✅ Seeded ${categories.length} categories, ${records.length} records`)
  console.log('   Demo login → user1@example.com / 12345678')
  console.log('──────────────────────────────────────────')

  await mongoose.disconnect()
  process.exit(0)
}

seed().catch(err => {
  console.error(err)
  process.exit(1)
})

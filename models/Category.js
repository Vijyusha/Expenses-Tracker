const mongoose = require('mongoose')

// Fixed set of categories, created once by the seed script.
// Records point at these via ObjectId reference.
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  icon: { type: String, default: '📦' },
  type: { type: String, enum: ['expense', 'income'], required: true }
})

module.exports = mongoose.model('Category', categorySchema)

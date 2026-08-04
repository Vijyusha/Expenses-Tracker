const mongoose = require('mongoose')

// ONE model handles both expenses and incomes, split by `type`.
// Cause → effect: this makes totals/balance a single query instead
// of stitching two collections together (cleaner than two models).
const recordSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // e.g. "Mess bill"
    type: { type: String, enum: ['expense', 'income'], required: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true, default: Date.now },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true // we filter by user on every query → index it
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model('Record', recordSchema)

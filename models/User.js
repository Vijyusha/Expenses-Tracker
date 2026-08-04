const mongoose = require('mongoose')

// One document per registered person.
// `password` always stores a bcrypt HASH — never the raw password.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { type: String, required: true },
    budget: { type: Number, default: 0, min: 0 } // monthly budget in ₹
  },
  { timestamps: true }
)

module.exports = mongoose.model('User', userSchema)

const express = require('express')
const router = express.Router()

const users = require('./users')
const records = require('./records')
const dashboard = require('./dashboard')
const { ensureAuthenticated } = require('../middleware/auth')

// Public: login / register / logout
router.use('/users', users)

// Private: everything money-related requires login
router.use('/records', ensureAuthenticated, records)
router.use('/dashboard', ensureAuthenticated, dashboard)

// Home → records list
router.get('/', (req, res) => res.redirect('/records'))

module.exports = router

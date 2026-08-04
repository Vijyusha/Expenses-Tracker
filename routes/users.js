const express = require('express')
const router = express.Router()
const passport = require('passport')

const userController = require('../controllers/userController')
const {
  ensureAuthenticated,
  forwardIfAuthenticated
} = require('../middleware/auth')

router.get('/register', forwardIfAuthenticated, userController.showRegister)
router.post('/register', userController.register)

router.get('/login', forwardIfAuthenticated, userController.showLogin)

// passport.authenticate runs config/passport.js → on success the session
// cookie is set; on failure the message goes into flash automatically.
router.post(
  '/login',
  passport.authenticate('local', {
    successRedirect: '/records',
    failureRedirect: '/users/login',
    failureFlash: true
  })
)

router.post('/logout', userController.logout)
router.post('/budget', ensureAuthenticated, userController.updateBudget)

module.exports = router

// ============================================================
//  Passport "local strategy" = login with email + password.
//  Cause → effect:
//    POST /users/login → passport runs the verify function below
//    → success: user id stored in the session cookie
//    → every later request: deserializeUser turns that id back
//      into a full user document available as req.user
// ============================================================
const LocalStrategy = require('passport-local').Strategy
const bcrypt = require('bcryptjs')
const User = require('../models/User')

module.exports = passport => {
  passport.use(
    new LocalStrategy(
      { usernameField: 'email' }, // our form field is "email", not "username"
      async (email, password, done) => {
        try {
          const user = await User.findOne({
            email: email.toLowerCase().trim()
          })
          if (!user) {
            return done(null, false, {
              message: 'That email is not registered.'
            })
          }

          // Compare typed password with the bcrypt hash in the DB
          const isMatch = await bcrypt.compare(password, user.password)
          if (!isMatch) {
            return done(null, false, {
              message: 'Email or password is incorrect.'
            })
          }

          return done(null, user)
        } catch (err) {
          return done(err)
        }
      }
    )
  )

  // What gets stored IN the session (keep it tiny: just the id)
  passport.serializeUser((user, done) => done(null, user.id))

  // How to rebuild req.user FROM the session on every request
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id)
      done(null, user)
    } catch (err) {
      done(err)
    }
  })
}

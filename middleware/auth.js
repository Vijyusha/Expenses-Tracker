// ============================================================
//  Route guards.
//  ensureAuthenticated → protects private pages (records, dashboard)
//  forwardIfAuthenticated → keeps logged-in users off login/register
// ============================================================
module.exports = {
  ensureAuthenticated: (req, res, next) => {
    if (req.isAuthenticated()) return next()
    req.flash('error', 'Please log in first.')
    res.redirect('/users/login')
  },

  forwardIfAuthenticated: (req, res, next) => {
    if (!req.isAuthenticated()) return next()
    res.redirect('/records')
  }
}

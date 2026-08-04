// Wraps an async controller so any thrown error lands in the
// Express error handler (app.js) instead of crashing the server.
module.exports = fn => (req, res, next) => fn(req, res, next).catch(next)

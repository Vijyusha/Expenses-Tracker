const express = require('express')
const router = express.Router()
const rc = require('../controllers/recordController')

// RESTful routes (auth is enforced in routes/index.js)
router.get('/', rc.list)            // list + filters
router.get('/new', rc.newForm)      // "add record" form
router.post('/', rc.create)         // create
router.get('/:id/edit', rc.editForm) // "edit record" form
router.put('/:id', rc.update)       // update (via method-override)
router.delete('/:id', rc.destroy)   // delete (via method-override)

module.exports = router

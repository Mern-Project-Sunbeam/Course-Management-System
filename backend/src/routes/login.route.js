const express = require('express')
const { logIn } = require('../controllers/login.controller')
const router = express.Router()

// --- Login Router ---
router.post('/' , logIn);

module.exports = router;
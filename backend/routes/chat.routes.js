const express = require('express')
const router = express.Router()
const { askAI } = require('../controllers/chat.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.post('/ask', authMiddleware, askAI)

module.exports = router

const express = require('express')
const router = express.Router()
const savingsController = require('../controllers/savings.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.get('/plan', authMiddleware, savingsController.getSavingsPlan)
router.get('/investment-advice', authMiddleware, savingsController.getInvestmentAdvice)

module.exports = router

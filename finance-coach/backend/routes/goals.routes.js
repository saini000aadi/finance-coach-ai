const express = require('express')
const router = express.Router()
const goalsController = require('../controllers/goals.controller')
const authMiddleware = require('../middleware/auth.middleware')

router.post('/create', authMiddleware, goalsController.createGoal)
router.get('/', authMiddleware, goalsController.getGoals)
router.put('/:id', authMiddleware, goalsController.updateGoal)
router.delete('/:id', authMiddleware, goalsController.deleteGoal)

module.exports = router

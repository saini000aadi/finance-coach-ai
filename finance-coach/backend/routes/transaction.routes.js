const express = require('express')
const router = express.Router()
const multer = require('multer')
const transactionController = require('../controllers/transaction.controller')
const authMiddleware = require('../middleware/auth.middleware')

const upload = multer({ storage: multer.memoryStorage() })

router.post('/upload', authMiddleware, upload.single('statement'), transactionController.uploadStatement)
router.get('/', authMiddleware, transactionController.getTransactions)
router.get('/summary', authMiddleware, transactionController.getSummary)
router.post('/add', authMiddleware, transactionController.addTransaction)
router.delete('/:id', authMiddleware, transactionController.deleteTransaction)

module.exports = router

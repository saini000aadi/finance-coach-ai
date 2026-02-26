const Transaction = require('../models/transaction.model')
const Alert = require('../models/alert.model')
const axios = require('axios')
const pdfParse = require('pdf-parse')
require('dotenv').config()

// Upload and parse bank statement
exports.uploadStatement = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    // Parse PDF
    const pdfData = await pdfParse(req.file.buffer)
    const text = pdfData.text
    const lines = text.split('\n')
    const transactions = []

    lines.forEach(line => {
      const match = line.match(/(\d{2}[\/\-]\d{2}[\/\-]\d{4})\s+(.+?)\s+([\d,]+\.\d{2})/)
      if (match) {
        transactions.push({
          date: match[1],
          description: match[2].trim(),
          amount: parseFloat(match[3].replace(',', '')),
          type: line.toLowerCase().includes('credit') ? 'credit' : 'debit'
        })
      }
    })

    if (transactions.length === 0) {
      return res.status(400).json({ message: 'No transactions found in the PDF. Please check format.' })
    }

    // Send to ML service for categorization
    let categorized = transactions
    try {
      const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/categorize`, { transactions })
      categorized = mlResponse.data
    } catch (mlError) {
      console.log('ML service not available, using default categories')
    }

    // Save to database
    const saved = await Transaction.bulkCreate(
      categorized.map(t => ({ ...t, user_id: req.user.id }))
    )

    res.json({ message: 'Statement uploaded successfully', count: saved.length })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get all transactions
exports.getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { user_id: req.user.id },
      order: [['date', 'DESC']]
    })
    res.json(transactions)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get spending summary
exports.getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { user_id: req.user.id }
    })

    const summary = {}
    let totalIncome = 0
    let totalExpense = 0

    transactions.forEach(t => {
      if (t.type === 'credit') {
        totalIncome += parseFloat(t.amount)
      } else {
        totalExpense += parseFloat(t.amount)
        if (!summary[t.category]) summary[t.category] = 0
        summary[t.category] += parseFloat(t.amount)
      }
    })

    res.json({ totalIncome, totalExpense, categoryWise: summary })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Add single transaction manually
exports.addTransaction = async (req, res) => {
  try {
    const { date, description, amount, type, category } = req.body
    const transaction = await Transaction.create({
      user_id: req.user.id,
      date, description, amount, type, category
    })
    res.status(201).json(transaction)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Delete transaction
exports.deleteTransaction = async (req, res) => {
  try {
    await Transaction.destroy({ where: { id: req.params.id, user_id: req.user.id } })
    res.json({ message: 'Transaction deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

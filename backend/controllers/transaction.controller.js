const Transaction = require('../models/transaction.model')
const Alert = require('../models/alert.model')
const axios = require('axios')
const pdfParse = require('pdf-parse')
const Groq = require('groq-sdk')
require('dotenv').config()

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// ✅ Date Fix Function
function fixDate(dateStr) {
  if (!dateStr) return new Date().toISOString()
  const parts = dateStr.split(/[\/\-\.]/)
  if (parts.length === 3) {
    let day, month, year
    if (parts[2].length === 4) {
      day = parts[0]; month = parts[1]; year = parts[2]
    } else if (parts[0].length === 4) {
      year = parts[0]; month = parts[1]; day = parts[2]
    } else {
      return new Date().toISOString()
    }
    const d = new Date(`${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`)
    if (!isNaN(d.getTime())) return d.toISOString()
  }
  const direct = new Date(dateStr)
  if (!isNaN(direct.getTime())) return direct.toISOString()
  return new Date().toISOString()
}

// ✅ Groq AI Parser
async function parseWithAI(text) {
  try {
    const prompt = `
You are a bank statement parser.
Extract ALL transactions from this bank statement.
Return ONLY a valid JSON array, no explanation.
Each item must have:
- date: string (DD/MM/YYYY)
- description: string
- amount: number
- type: "credit" or "debit"

Bank Statement Text:
${text.substring(0, 8000)}

Example output:
[
  {"date":"01/01/2026","description":"Salary Credit","amount":50000,"type":"credit"},
  {"date":"02/01/2026","description":"Zomato Order","amount":450,"type":"debit"}
]
`
    const completion = await groq.chat.completions.create({
      model: 'llama3-8b-8192',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2048
    })

    const aiText = completion.choices[0].message.content
    console.log('🤖 Groq Response:', aiText.substring(0, 300))
    const jsonMatch = aiText.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      console.log('✅ Groq parsed:', parsed.length, 'transactions')
      return parsed
    }
    return []
  } catch (err) {
    console.log('⚠️ Groq failed:', err.message)
    return []
  }
}

// ✅ Manual Parser
function parseManually(text) {
  const transactions = []
  const regex = /(\d{2}\/\d{2}\/\d{4})([A-Za-z][A-Za-z\s]+?)([\d]+\.?\d*)\s*(CREDIT|DEBIT)/g
  let m
  while ((m = regex.exec(text)) !== null) {
    transactions.push({
      date: m[1].trim(),
      description: m[2].trim(),
      amount: parseFloat(m[3].replace(/,/g, '')),
      type: m[4].toLowerCase()
    })
  }
  console.log('🔧 Manual parser found:', transactions.length, 'transactions')
  return transactions
}

// ✅ Auto Category
function autoCategory(description) {
  const desc = (description || '').toLowerCase()
  if (desc.includes('zomato') || desc.includes('swiggy') || desc.includes('food')) return 'Food'
  if (desc.includes('uber') || desc.includes('ola') || desc.includes('petrol')) return 'Travel'
  if (desc.includes('amazon') || desc.includes('flipkart') || desc.includes('myntra')) return 'Shopping'
  if (desc.includes('electricity') || desc.includes('bill') || desc.includes('wifi')) return 'Bills'
  if (desc.includes('netflix') || desc.includes('spotify') || desc.includes('prime')) return 'Entertainment'
  if (desc.includes('hospital') || desc.includes('doctor') || desc.includes('medical')) return 'Medical'
  if (desc.includes('school') || desc.includes('college') || desc.includes('fees')) return 'Education'
  if (desc.includes('salary') || desc.includes('income') || desc.includes('bonus')) return 'Salary'
  if (desc.includes('emi') || desc.includes('loan')) return 'EMI'
  return 'Others'
}

// ✅ Upload Statement
exports.uploadStatement = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

    const pdfData = await pdfParse(req.file.buffer)
    const text = pdfData.text

    let transactions = await parseWithAI(text)
    if (transactions.length === 0) {
      transactions = parseManually(text)
    }

    if (transactions.length === 0) {
      return res.status(400).json({ message: 'No transactions found in PDF.', pdfText: text.substring(0, 500) })
    }

    let categorized
    try {
      const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/categorize`, { transactions }, { timeout: 5000 })
      categorized = mlResponse.data
    } catch {
      categorized = transactions.map(t => ({ ...t, category: autoCategory(t.description) }))
    }

    const saved = await Transaction.bulkCreate(
      categorized.map(t => ({ ...t, date: fixDate(t.date), user_id: req.user.id, category: t.category || 'Others' }))
    )

    res.json({ message: 'Statement uploaded successfully', count: saved.length })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// ✅ Get All Transactions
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

// ✅ Get Summary
exports.getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({ where: { user_id: req.user.id } })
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

// ✅ Add Transaction Manually
exports.addTransaction = async (req, res) => {
  try {
    const { date, description, amount, type, category } = req.body
    const transaction = await Transaction.create({
      user_id: req.user.id,
      date: fixDate(date),
      description, amount, type,
      category: category || 'Others'
    })
    res.status(201).json(transaction)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// ✅ Delete Transaction
exports.deleteTransaction = async (req, res) => {
  try {
    await Transaction.destroy({ where: { id: req.params.id, user_id: req.user.id } })
    res.json({ message: 'Transaction deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

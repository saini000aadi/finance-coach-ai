const { Op } = require('sequelize')
const Transaction = require('../models/transaction.model')
const Groq = require('groq-sdk')
require('dotenv').config()

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

exports.askAI = async (req, res) => {
  try {
    const { question } = req.body
    const userId = req.user.id

    const transactions = await Transaction.findAll({
      where: { user_id: userId },
      order: [['date', 'DESC']],
      limit: 50
    })

    const transactionSummary = transactions.map(t =>
      `${t.date} | ${t.description} | ${t.type} | ₹${t.amount} | ${t.category}`
    ).join('\n')

    const prompt = `
You are a personal finance advisor. Always reply in English only.
User transactions:
${transactionSummary}

User question: ${question}

Give helpful financial advice in English.
`

    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    })

    const answer = completion.choices[0].message.content
    res.json({ answer })

  } catch (error) {
    console.log('❌ Error:', error.message)
    res.status(500).json({ error: error.message })
  }
}

const Transaction = require('../models/transaction.model')
const SavingsPlan = require('../models/savingsplan.model')
const User = require('../models/user.model')
const axios = require('axios')
require('dotenv').config()

// Generate savings plan
exports.getSavingsPlan = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id)
    const transactions = await Transaction.findAll({ where: { user_id: req.user.id } })

    const totalExpense = transactions
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0)

    const income = parseFloat(user.monthly_income) || 0
    const avgMonthlyExpense = totalExpense / (transactions.length > 0 ? 3 : 1)
    const surplus = income - avgMonthlyExpense
    const savingsRate = income > 0 ? (surplus / income) * 100 : 0

    let plan = {}

    if (savingsRate < 10) {
      plan = {
        status: 'Critical',
        message: 'You are spending almost everything you earn!',
        recommended_savings: (income * 0.10).toFixed(2),
        tips: [
          'Cut down on entertainment expenses',
          'Reduce dining out',
          'Cancel unused subscriptions',
          'Set a strict monthly budget'
        ]
      }
    } else if (savingsRate < 20) {
      plan = {
        status: 'Below Average',
        message: 'You can save more with small changes',
        recommended_savings: (income * 0.20).toFixed(2),
        tips: [
          'Try to save 20% of your income',
          'Track every expense',
          'Avoid impulse purchases'
        ]
      }
    } else if (savingsRate < 30) {
      plan = {
        status: 'Good',
        message: 'You are saving well, keep it up!',
        recommended_savings: (income * 0.25).toFixed(2),
        tips: [
          'Consider investing your savings',
          'Build an emergency fund',
          'Start a SIP in mutual funds'
        ]
      }
    } else {
      plan = {
        status: 'Excellent',
        message: 'Outstanding savings habit!',
        recommended_savings: (income * 0.30).toFixed(2),
        tips: [
          'Invest in stocks or mutual funds',
          'Consider real estate investment',
          'Maximize tax saving instruments like PPF, ELSS'
        ]
      }
    }

    plan.income = income
    plan.avg_monthly_expense = avgMonthlyExpense.toFixed(2)
    plan.surplus = surplus.toFixed(2)
    plan.savings_rate = savingsRate.toFixed(2)

    res.json(plan)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get investment advice
exports.getInvestmentAdvice = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id)
    const risk = user.risk_appetite || 'medium'

    let advice = []

    if (risk === 'low') {
      advice = [
        { name: 'Fixed Deposit (FD)', return: '6-7%', risk: 'Very Low', description: 'Safe investment with guaranteed returns' },
        { name: 'Public Provident Fund (PPF)', return: '7.1%', risk: 'Very Low', description: 'Government backed, tax saving investment' },
        { name: 'Government Bonds', return: '6-8%', risk: 'Low', description: 'Stable returns backed by government' },
        { name: 'Gold ETF', return: '8-10%', risk: 'Low', description: 'Digital gold investment' }
      ]
    } else if (risk === 'medium') {
      advice = [
        { name: 'Mutual Funds (SIP)', return: '10-12%', risk: 'Medium', description: 'Start with small monthly SIP amounts' },
        { name: 'Index Funds', return: '10-12%', risk: 'Medium', description: 'Track market index like Nifty 50' },
        { name: 'Corporate Bonds', return: '8-10%', risk: 'Medium', description: 'Higher returns than FD with moderate risk' },
        { name: 'Balanced Mutual Funds', return: '10-14%', risk: 'Medium', description: 'Mix of equity and debt funds' }
      ]
    } else {
      advice = [
        { name: 'Direct Stocks', return: '15-20%+', risk: 'High', description: 'High potential returns with high risk' },
        { name: 'Small Cap Funds', return: '15-25%', risk: 'High', description: 'Small company stocks with high growth potential' },
        { name: 'Cryptocurrency', return: 'Variable', risk: 'Very High', description: 'High risk high reward digital assets' },
        { name: 'Startup Investment', return: 'Variable', risk: 'Very High', description: 'Angel investing in early stage startups' }
      ]
    }

    res.json({ risk_appetite: risk, advice })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

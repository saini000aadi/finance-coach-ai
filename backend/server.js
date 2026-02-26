const express = require('express')
const cors = require('cors')
require('dotenv').config()

const sequelize = require('./config/db.config')

// Import all models so they sync
require('./models/user.model')
require('./models/transaction.model')
require('./models/goal.model')
require('./models/savingsplan.model')
require('./models/alert.model')

// Import Routes
const authRoutes = require('./routes/auth.routes')
const transactionRoutes = require('./routes/transaction.routes')
const goalRoutes = require('./routes/goals.routes')
const savingsRoutes = require('./routes/savings.routes')
const chatRoutes = require('./routes/chat.routes')        // ✅ NEW

const app = express()

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/goals', goalRoutes)
app.use('/api/savings', savingsRoutes)
app.use('/api/chat', chatRoutes)                          // ✅ NEW

// Test Route
app.get('/', (req, res) => {
  res.json({ message: '✅ Finance Coach API is running!' })
})

const PORT = process.env.PORT || 5000

// Sync Database and Start Server
sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Database connected and synced')
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`)
    })
  })
  .catch(err => {
    console.log('❌ Database connection failed:', err.message)
  })

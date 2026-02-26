const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/user.model')
require('dotenv').config()

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, monthly_income, risk_appetite, age } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      monthly_income,
      risk_appetite,
      age
    })

    res.status(201).json({ message: 'User registered successfully', userId: user.id })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ where: { email } })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' })
    }

    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        monthly_income: user.monthly_income,
        risk_appetite: user.risk_appetite
      }
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    })
    res.json(user)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Update Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, monthly_income, risk_appetite, age } = req.body
    await User.update(
      { name, phone, monthly_income, risk_appetite, age },
      { where: { id: req.user.id } }
    )
    res.json({ message: 'Profile updated successfully' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const Goal = require('../models/goal.model')

// Create goal
exports.createGoal = async (req, res) => {
  try {
    const { goal_name, target_amount, deadline } = req.body

    // Calculate monthly required
    const today = new Date()
    const deadlineDate = new Date(deadline)
    const months = Math.max(1,
      (deadlineDate.getFullYear() - today.getFullYear()) * 12 +
      (deadlineDate.getMonth() - today.getMonth())
    )
    const monthly_required = (target_amount / months).toFixed(2)

    const goal = await Goal.create({
      user_id: req.user.id,
      goal_name,
      target_amount,
      deadline,
      monthly_required,
      current_savings: 0,
      status: 'active'
    })

    res.status(201).json(goal)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Get all goals
exports.getGoals = async (req, res) => {
  try {
    const goals = await Goal.findAll({ where: { user_id: req.user.id } })
    res.json(goals)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Update goal savings
exports.updateGoal = async (req, res) => {
  try {
    const { current_savings } = req.body
    const goal = await Goal.findOne({ where: { id: req.params.id, user_id: req.user.id } })

    if (!goal) return res.status(404).json({ message: 'Goal not found' })

    // Check if goal completed
    const status = current_savings >= goal.target_amount ? 'completed' : 'active'

    await goal.update({ current_savings, status })
    res.json({ message: 'Goal updated', goal })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

// Delete goal
exports.deleteGoal = async (req, res) => {
  try {
    await Goal.destroy({ where: { id: req.params.id, user_id: req.user.id } })
    res.json({ message: 'Goal deleted' })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

const { DataTypes } = require('sequelize')
const sequelize = require('../config/db.config')

const Goal = sequelize.define('Goal', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  goal_name: {
    type: DataTypes.STRING
  },
  target_amount: {
    type: DataTypes.DECIMAL(10, 2)
  },
  current_savings: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  deadline: {
    type: DataTypes.DATE
  },
  monthly_required: {
    type: DataTypes.DECIMAL(10, 2)
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active'
  }
}, {
  tableName: 'goals',
  timestamps: true
})

module.exports = Goal

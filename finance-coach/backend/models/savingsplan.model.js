const { DataTypes } = require('sequelize')
const sequelize = require('../config/db.config')

const SavingsPlan = sequelize.define('SavingsPlan', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  month: {
    type: DataTypes.STRING
  },
  recommended_savings: {
    type: DataTypes.DECIMAL(10, 2)
  },
  actual_savings: {
    type: DataTypes.DECIMAL(10, 2)
  }
}, {
  tableName: 'savings_plans',
  timestamps: true
})

module.exports = SavingsPlan

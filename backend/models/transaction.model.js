const { DataTypes } = require('sequelize')
const sequelize = require('../config/db.config')

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  date: {
    type: DataTypes.DATE
  },
  description: {
    type: DataTypes.TEXT
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2)
  },
  type: {
    type: DataTypes.STRING
  },
  category: {
    type: DataTypes.STRING
  },
  is_anomaly: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'transactions',
  timestamps: true
})

module.exports = Transaction

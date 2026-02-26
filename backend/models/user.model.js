const { DataTypes } = require('sequelize')
const sequelize = require('../config/db.config')

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    unique: true
  },
  password: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  monthly_income: {
    type: DataTypes.DECIMAL(10, 2)
  },
  risk_appetite: {
    type: DataTypes.STRING
  },
  age: {
    type: DataTypes.INTEGER
  }
}, {
  tableName: 'users',
  timestamps: true
})

module.exports = User

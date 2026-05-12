const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  requestId: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'requests', key: 'id' } },
  amount: { type: DataTypes.INTEGER, allowNull: false },
  currency: { type: DataTypes.STRING, defaultValue: 'INR' },
  razorpayOrderId: { type: DataTypes.STRING, allowNull: false },
  razorpayPaymentId: { type: DataTypes.STRING },
  razorpaySignature: { type: DataTypes.STRING },
  status: { type: DataTypes.ENUM('created', 'paid', 'failed'), defaultValue: 'created' },
}, {
  tableName: 'payments',
  timestamps: true,
  indexes: [{ fields: ['razorpayOrderId'] }],
});

module.exports = Payment;

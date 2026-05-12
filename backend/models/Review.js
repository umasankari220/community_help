const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Review = sequelize.define('Review', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  serviceId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'services', key: 'id' } },
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  comment: { type: DataTypes.STRING(500), allowNull: false },
}, {
  tableName: 'reviews',
  timestamps: true,
  indexes: [{ unique: true, fields: ['serviceId', 'userId'] }],
});

module.exports = Review;

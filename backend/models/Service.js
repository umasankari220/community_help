const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Service = sequelize.define('Service', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(100), allowNull: false },
  category: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.STRING(500), allowNull: false },
  providerId: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  location: { type: DataTypes.STRING, allowNull: false },
  price: { type: DataTypes.STRING, allowNull: true },
  image: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'services',
  timestamps: true,
});

module.exports = Service;

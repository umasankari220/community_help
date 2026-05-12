const { Sequelize } = require('sequelize');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const sequelize = new Sequelize(
  process.env.PG_DATABASE,
  process.env.PG_USER,
  process.env.PG_PASSWORD,
  {
    host: process.env.PG_HOST || 'localhost',
    port: Number(process.env.PG_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL Connected:', process.env.PG_HOST);

    // Define associations (models must be registered first via require in server.js)
    const { User, Service, Request, Review, Payment } = sequelize.models;

    // Service belongs to User (provider)
    Service.belongsTo(User, { foreignKey: 'providerId' });
    User.hasMany(Service, { foreignKey: 'providerId', onDelete: 'CASCADE' });

    // Request belongs to User and Service
    Request.belongsTo(User, { foreignKey: 'userId' });
    Request.belongsTo(Service, { foreignKey: 'serviceId' });
    User.hasMany(Request, { foreignKey: 'userId', onDelete: 'CASCADE' });
    Service.hasMany(Request, { foreignKey: 'serviceId', onDelete: 'CASCADE' });

    // Review belongs to User and Service
    Review.belongsTo(User, { foreignKey: 'userId' });
    Review.belongsTo(Service, { foreignKey: 'serviceId' });
    User.hasMany(Review, { foreignKey: 'userId', onDelete: 'CASCADE' });
    Service.hasMany(Review, { foreignKey: 'serviceId', onDelete: 'CASCADE' });

    // Payment belongs to User
    Payment.belongsTo(User, { foreignKey: 'userId' });
    User.hasMany(Payment, { foreignKey: 'userId', onDelete: 'CASCADE' });

    // Sync all models — creates/alters tables
    await sequelize.sync({ alter: true });
    console.log('Database tables synced.');
  } catch (error) {
    console.error('PostgreSQL connection error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

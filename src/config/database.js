const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const logger = console;

// SQLite configuration
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DB_STORAGE || path.join(__dirname, '../../database.sqlite'),
  logging: (msg) => logger.debug(msg),
  define: {
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  },
  // SQLite specific options
  dialectOptions: {
    // Your sqlite3 options here
    // for instance, this is how you can configure the database opening mode:
    mode: Sequelize.QueryTypes.SELECT
  }
});

module.exports = {
  sequelize,
  Sequelize,
  logger
};

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Country = sequelize.define('Country', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true
    }
  },
  capital: {
    type: DataTypes.STRING(100)
  },
  region: {
    type: DataTypes.STRING(100)
  },
  population: {
    type: DataTypes.BIGINT,
    allowNull: false,
    validate: {
      min: 0
    }
  },
  currency_code: {
    type: DataTypes.STRING(3)
  },
  exchange_rate: {
    type: DataTypes.DECIMAL(20, 6)
  },
  estimated_gdp: {
    type: DataTypes.DECIMAL(30, 2)
  },
  flag_url: {
    type: DataTypes.STRING(255)
  },
  last_refreshed_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'countries',
  timestamps: true,
  underscored: true,
  indexes: [
    { name: 'idx_country_name', fields: ['name'], unique: true },
    { name: 'idx_country_region', fields: ['region'] },
    { name: 'idx_country_currency', fields: ['currency_code'] }
  ]
});

// Class methods
Country.findByRegion = function(region) {
  return this.findAll({ where: { region } });
};

Country.findByCurrency = function(currencyCode) {
  return this.findAll({ where: { currency_code: currencyCode } });
};

Country.getTopCountriesByGDP = function(limit = 5) {
  return this.findAll({
    order: [['estimated_gdp', 'DESC']],
    limit: parseInt(limit, 10)
  });
};

module.exports = Country;

const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/sequelize');

const Movie = sequelize.define('Movie', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1800,
      max: new Date().getFullYear() + 10
    }
  },
  rating: {
    type: DataTypes.DECIMAL(3, 1),
    allowNull: false,
    defaultValue: 0.0,
    validate: {
      min: 0,
      max: 10
    }
  },
  ratingCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    field: 'rating_count',
    validate: {
      min: 0
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  producerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'producers',
      key: 'id'
    }
  },
  posterUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'poster_url',
    validate: {
      isUrl: true
    }
  }
}, {
  tableName: 'movies',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Movie;

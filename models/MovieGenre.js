const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/sequelize');

const MovieGenre = sequelize.define('MovieGenre', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  movieId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'movies',
      key: 'id'
    },
    field: 'movie_id'
  },
  genreId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'genres',
      key: 'id'
    },
    field: 'genre_id'
  }
}, {
  tableName: 'movie_genres',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['movie_id', 'genre_id']
    }
  ]
});

module.exports = MovieGenre;

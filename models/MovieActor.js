const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/sequelize');

const MovieActor = sequelize.define('MovieActor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  movieId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'movie_id',
    references: {
      model: 'movies',
      key: 'id'
    }
  },
  actorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'actor_id',
    references: {
      model: 'actors',
      key: 'id'
    }
  }
}, {
  tableName: 'movie_actors',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false, // No updated_at column in existing table
  indexes: [
    {
      unique: true,
      fields: ['movie_id', 'actor_id']
    }
  ]
});

module.exports = MovieActor;

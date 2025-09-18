const { sequelize } = require('../database/sequelize');

// Import models
const User = require('./User');
const Movie = require('./Movie');
const Actor = require('./Actor');
const Producer = require('./Producer');
const MovieActor = require('./MovieActor');
const UserToken = require('./UserToken');
const Genre = require('./Genre');
const MovieGenre = require('./MovieGenre');
const MovieRating = require('./MovieRating');

// Define associations

// Movie ↔ Actor (Many-to-Many through MovieActor)
Movie.belongsToMany(Actor, {
  through: MovieActor,
  foreignKey: 'movieId',
  otherKey: 'actorId',
  as: 'actors'
});

Actor.belongsToMany(Movie, {
  through: MovieActor,
  foreignKey: 'actorId',
  otherKey: 'movieId',
  as: 'movies'
});

// Movie ↔ Producer (One-to-Many: One Producer can produce many Movies)
Movie.belongsTo(Producer, {
  foreignKey: 'producerId',
  as: 'producer'
});

Producer.hasMany(Movie, {
  foreignKey: 'producerId',
  as: 'movies'
});

// Movie ↔ Genre (Many-to-Many through MovieGenre)
Movie.belongsToMany(Genre, {
  through: MovieGenre,
  foreignKey: 'movieId',
  otherKey: 'genreId',
  as: 'genres'
});

Genre.belongsToMany(Movie, {
  through: MovieGenre,
  foreignKey: 'genreId',
  otherKey: 'movieId',
  as: 'movies'
});

// Movie ↔ User (Many-to-Many through MovieRating for ratings)
Movie.belongsToMany(User, {
  through: MovieRating,
  foreignKey: 'movieId',
  otherKey: 'userId',
  as: 'raters'
});

User.belongsToMany(Movie, {
  through: MovieRating,
  foreignKey: 'userId',
  otherKey: 'movieId',
  as: 'ratedMovies'
});

// Movie ↔ MovieRating (One-to-Many: One Movie can have many Ratings)
Movie.hasMany(MovieRating, {
  foreignKey: 'movieId',
  as: 'ratings'
});

MovieRating.belongsTo(Movie, {
  foreignKey: 'movieId',
  as: 'movie'
});

// User ↔ MovieRating (One-to-Many: One User can have many Ratings)
User.hasMany(MovieRating, {
  foreignKey: 'userId',
  as: 'ratings'
});

MovieRating.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// User ↔ UserToken (One-to-Many: One User can have many Tokens)
User.hasMany(UserToken, {
  foreignKey: 'userId',
  as: 'tokens'
});

UserToken.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Export models and sequelize instance
module.exports = {
  sequelize,
  User,
  Movie,
  Actor,
  Producer,
  MovieActor,
  UserToken,
  Genre,
  MovieGenre,
  MovieRating
};
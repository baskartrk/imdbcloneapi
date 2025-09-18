const express = require('express');
const router = express.Router();
const { Movie, Actor, Producer, Genre, MovieRating } = require('../models');
const { Op } = require('sequelize');
const { sendSuccess, sendError, sendNotFound } = require('../utils/response');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/public/movies - Get all movies (public)
router.get('/', asyncHandler(async (req, res) => {
  const { genre } = req.query;
  
  // Build where clause
  const whereClause = {};

  const options = {
    where: whereClause,
    order: [['rating', 'DESC'], ['year', 'DESC']],
    include: [
      {
        model: Genre,
        as: 'genres',
        through: { attributes: [] }
      }
    ]
  };

  const movies = await Movie.findAll(options);

  // Transform data to simple format
  const transformedMovies = movies.map(movie => ({
    id: movie.id,
    title: movie.title,
    poster_path: movie.posterUrl,
    rating: parseFloat(movie.rating || 0),
    ratingCount: parseInt(movie.ratingCount || 0),
    year: movie.year,
    description: movie.description || 'No description available',
    genres: movie.genres ? movie.genres.map(genre => genre.name) : []
  }));

  // Disable caching for debugging
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });

  return sendSuccess(res, transformedMovies, 'Movies retrieved successfully', 200, {
    count: movies.length
  });
}));

// GET /api/public/movies/:id - Get specific movie by ID (public)
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return sendError(res, 'Invalid movie ID', 400);
  }

  const options = {
    where: { id: parseInt(id) },
    include: [
      {
        model: Actor,
        as: 'actors',
        through: {
          attributes: []
        }
      },
      {
        model: Producer,
        as: 'producer'
      },
      {
        model: Genre,
        as: 'genres',
        through: { attributes: [] }
      }
    ]
  };

  const movie = await Movie.findOne(options);

  if (!movie) {
    return sendNotFound(res, 'Movie');
  }

  // Disable caching for debugging
  res.set({
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });

  return sendSuccess(res, movie, 'Movie retrieved successfully');
}));

module.exports = router;
const express = require('express');
const router = express.Router();
const { Movie, Actor, Producer } = require('../models');
const { Op } = require('sequelize');

// GET /api/public/movies/:movieId/actors - Get all actors for a specific movie (public)
router.get('/movies/:movieId/actors', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);

    const movie = await Movie.findByPk(movieId, {
      include: [{
        model: Actor,
        as: 'actors',
        through: {
          attributes: []
        }
      }]
    });

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    res.json({
      success: true,
      count: movie.actors.length,
      data: movie.actors
    });
  } catch (error) {
    console.error('Error fetching movie actors:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch movie actors'
    });
  }
});

// GET /api/public/movies/:movieId/producer - Get producer for a specific movie (public, one-to-many)
router.get('/movies/:movieId/producer', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);

    const movie = await Movie.findByPk(movieId, {
      include: [{
        model: Producer,
        as: 'producer'
      }]
    });

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: 'Movie not found'
      });
    }

    res.json({
      success: true,
      data: movie.producer
    });
  } catch (error) {
    console.error('Error fetching movie producer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch movie producer'
    });
  }
});

module.exports = router;
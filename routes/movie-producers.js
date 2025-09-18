const express = require('express');
const router = express.Router();
const { Movie, Producer } = require('../models');
const { Op } = require('sequelize');

router.get('/:movieId/producer', async (req, res) => {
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
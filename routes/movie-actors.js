const express = require('express');
const router = express.Router();
const { Movie, Actor, MovieActor } = require('../models');

router.get('/:movieId/actors', async (req, res) => {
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

module.exports = router;
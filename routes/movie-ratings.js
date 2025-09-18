const express = require('express');
const router = express.Router();
const { MovieRating, Movie, User } = require('../models');
const { Op } = require('sequelize');
const { sendSuccess, sendError, sendValidationError, sendNotFound, sendConflict } = require('../utils/response');
const { validateRequired, isValidRating } = require('../utils/validation');
const { updateMovieRatingStats } = require('../utils/ratingUtils');

// POST /api/movies/:movieId/ratings - Rate a movie
router.post('/:movieId/ratings', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const userId = req.user.id; // From auth middleware
    const { rating } = req.body;

    // Validate required fields
    const requiredFields = ['rating'];
    const validation = validateRequired(req.body, requiredFields);
    if (!validation.isValid) {
      return sendValidationError(res, 'Missing required fields', validation.errors);
    }

    // Validate rating
    if (!isValidRating(parseInt(rating))) {
      return sendValidationError(res, 'Invalid rating', { rating: 'Rating must be an integer between 1 and 10' });
    }

    // Check if movie exists
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }
    console.log(">>>>>>>>>>>>>>>>>>>>>>>>", userId, movieId);    

    // Check if user has already rated this movie
    const existingRating = await MovieRating.findOne({
      where: {
        userId: userId,
        movieId: movieId
      }
    });

    if (existingRating) {
      return sendConflict(res, 'You have already rated this movie');
    }

    // Create new rating
    const movieRating = await MovieRating.create({
      userId: userId,
      movieId: movieId,
      rating: parseInt(rating)
    });

    // Update movie rating statistics
    await updateMovieRatingStats(movieId);

    // Fetch the rating with user and movie details
    const ratingWithDetails = await MovieRating.findByPk(movieRating.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Movie, as: 'movie', attributes: ['id', 'title', 'year'] }
      ]
    });

    return sendSuccess(res, ratingWithDetails, 'Movie rated successfully', 201);
  } catch (error) {
    console.error('Error rating movie:', error);
    return sendError(res, 'Failed to rate movie', 500);
  }
});

// PUT /api/movies/:movieId/ratings - Update movie rating
router.put('/:movieId/ratings', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const userId = req.user.id; // From auth middleware
    const { rating } = req.body;

    // Validate rating if provided
    if (rating !== undefined && !isValidRating(parseInt(rating))) {
      return sendValidationError(res, 'Invalid rating', { rating: 'Rating must be an integer between 1 and 10' });
    }

    // Find existing rating
    const existingRating = await MovieRating.findOne({
      where: {
        userId: userId,
        movieId: movieId
      }
    });

    if (!existingRating) {
      return sendNotFound(res, 'Rating');
    }

    // Update rating
    const updateData = {};
    if (rating !== undefined) updateData.rating = parseInt(rating);

    await existingRating.update(updateData);

    // Update movie rating statistics
    await updateMovieRatingStats(movieId);

    // Fetch the updated rating with details
    const updatedRating = await MovieRating.findByPk(existingRating.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Movie, as: 'movie', attributes: ['id', 'title', 'year'] }
      ]
    });

    return sendSuccess(res, updatedRating, 'Rating updated successfully');
  } catch (error) {
    console.error('Error updating rating:', error);
    return sendError(res, 'Failed to update rating', 500);
  }
});

// DELETE /api/movies/:movieId/ratings - Remove movie rating
router.delete('/:movieId/ratings', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const userId = req.user.id; // From auth middleware

    // Find existing rating
    const existingRating = await MovieRating.findOne({
      where: {
        userId: userId,
        movieId: movieId
      }
    });

    if (!existingRating) {
      return sendNotFound(res, 'Rating');
    }

    await existingRating.destroy();

    // Update movie rating statistics
    await updateMovieRatingStats(movieId);

    return sendSuccess(res, null, 'Rating removed successfully');
  } catch (error) {
    console.error('Error removing rating:', error);
    return sendError(res, 'Failed to remove rating', 500);
  }
});

// GET /api/movies/:movieId/ratings - Get all ratings for a movie
router.get('/:movieId/ratings', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const { page = 1, limit = 10 } = req.query;

    // Check if movie exists
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    // Get ratings with pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const ratings = await MovieRating.findAndCountAll({
      where: { movieId: movieId },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    return sendSuccess(res, ratings.rows, 'Ratings retrieved successfully', 200, {
      count: ratings.rows.length,
      totalCount: ratings.count,
      page: parseInt(page),
      totalPages: Math.ceil(ratings.count / parseInt(limit))
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    return sendError(res, 'Failed to fetch ratings', 500);
  }
});

router.get('/my-ratings', async (req, res) => {
  try {
    const userId = req.user.id; 
    
    console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");

    const ratings = await MovieRating.findAndCountAll({
      where: { userId: userId },
      attributes: ['id', 'userId', 'movieId', 'rating', 'created_at'],
      order: [['created_at', 'DESC']],
    });

    return sendSuccess(res, ratings.rows, 'Your ratings retrieved successfully', 200, {
      totalCount: ratings.count,
    });
  } catch (error) {
    console.error('Error fetching user ratings:', error);
    return sendError(res, 'Failed to fetch your ratings', 500);
  }
});

module.exports = router;

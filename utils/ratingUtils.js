const { Movie, MovieRating } = require('../models');

/**
 * Update movie rating statistics (average rating and count)
 * @param {number} movieId - Movie ID to update
 * @returns {Promise<Object>} - Updated movie with rating statistics
 */
const updateMovieRatingStats = async (movieId) => {
  try {
    // Validate movieId
    if (!movieId || isNaN(movieId) || movieId <= 0) {
      console.error('Invalid movieId provided to updateMovieRatingStats:', movieId);
      return {
        movieId,
        rating: 0,
        ratingCount: 0,
        updated: false,
        error: 'Invalid movieId'
      };
    }

    // Get all ratings for the movie
    const ratings = await MovieRating.findAll({
      where: { movieId: parseInt(movieId) },
      attributes: ['rating']
    });

    // Calculate statistics
    const ratingCount = ratings.length;
    const averageRating = ratingCount > 0 
      ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratingCount 
      : 0.0;

    // Round to 1 decimal place
    const roundedAverage = Math.round(averageRating * 10) / 10;

    // Update movie with new statistics
    const movie = await Movie.findByPk(parseInt(movieId));
    if (movie) {
      await movie.update({
        rating: roundedAverage,
        ratingCount: ratingCount
      });
    }

    return {
      movieId,
      rating: roundedAverage,
      ratingCount,
      updated: true
    };
  } catch (error) {
    console.error('Error updating movie rating stats:', error);
    throw error;
  }
};

/**
 * Update rating statistics for multiple movies
 * @param {Array<number>} movieIds - Array of movie IDs to update
 * @returns {Promise<Array>} - Array of updated movie statistics
 */
const updateMultipleMovieRatingStats = async (movieIds) => {
  try {
    const results = [];
    for (const movieId of movieIds) {
      const result = await updateMovieRatingStats(movieId);
      results.push(result);
    }
    return results;
  } catch (error) {
    console.error('Error updating multiple movie rating stats:', error);
    throw error;
  }
};

/**
 * Get movie rating statistics without updating
 * @param {number} movieId - Movie ID
 * @returns {Promise<Object>} - Current rating statistics
 */
const getMovieRatingStats = async (movieId) => {
  try {
    const ratings = await MovieRating.findAll({
      where: { movieId: movieId },
      attributes: ['rating']
    });

    const ratingCount = ratings.length;
    const averageRating = ratingCount > 0 
      ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratingCount 
      : 0.0;

    return {
      movieId,
      rating: Math.round(averageRating * 10) / 10,
      ratingCount
    };
  } catch (error) {
    console.error('Error getting movie rating stats:', error);
    throw error;
  }
};

module.exports = {
  updateMovieRatingStats,
  updateMultipleMovieRatingStats,
  getMovieRatingStats
};

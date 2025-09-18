const express = require('express');
const router = express.Router();
const { Movie, Actor, Producer, MovieActor, Genre, MovieGenre } = require('../models');
const { Op } = require('sequelize');
const { sendSuccess, sendError, sendValidationError, sendNotFound, sendConflict } = require('../utils/response');
const { validateRequired, isValidYear, isValidRating, sanitizeString } = require('../utils/validation');

// Note: GET routes are handled by public routes (/api/public/movies)
// This file only contains POST/PUT/DELETE operations that require authentication

// POST /api/movies - Create new movie
router.post('/', async (req, res) => {
  try {
    const { title, year, genres, description, producerId, posterUrl, actorIds } = req.body;

    // Validate required fields
    const requiredFields = ['title', 'year', 'genres', 'producerId'];
    const validation = validateRequired(req.body, requiredFields);
    if (!validation.isValid) {
      return sendValidationError(res, 'Missing required fields', validation.errors);
    }

    // Validate genres array
    if (!Array.isArray(genres) || genres.length === 0) {
      return sendValidationError(res, 'Invalid genres', { genres: 'Genres must be a non-empty array' });
    }

    // Validate actorIds array (optional)
    if (actorIds && !Array.isArray(actorIds)) {
      return sendValidationError(res, 'Invalid actorIds', { actorIds: 'ActorIds must be an array' });
    }

    // Validate year
    if (!isValidYear(parseInt(year))) {
      return sendValidationError(res, 'Invalid year', { year: 'Year must be between 1800 and current year + 10' });
    }

    // Sanitize inputs
    const sanitizedData = {
      title: sanitizeString(title),
      year: parseInt(year),
      description: description ? sanitizeString(description) : null,
      producerId: parseInt(producerId),
      posterUrl: posterUrl ? sanitizeString(posterUrl) : null
    };

    // Check if movie already exists
    const existingMovie = await Movie.findOne({
      where: {
        title: sanitizedData.title,
        year: sanitizedData.year
      }
    });

    if (existingMovie) {
      return sendConflict(res, 'Movie already exists');
    }

    // Verify producer exists (now mandatory)
    const producer = await Producer.findByPk(sanitizedData.producerId);
    if (!producer) {
      return sendNotFound(res, 'Producer');
    }

    // Find or create genres
    const genreObjects = [];
    for (const genreName of genres) {
      const sanitizedGenreName = sanitizeString(genreName);
      let genre = await Genre.findOne({ where: { name: sanitizedGenreName } });
      if (!genre) {
        genre = await Genre.create({ name: sanitizedGenreName });
      }
      genreObjects.push(genre);
    }

    // Create new movie using Sequelize
    const movie = await Movie.create(sanitizedData);

    // Associate genres with movie
    await movie.setGenres(genreObjects);

    // Handle actors if provided
    if (actorIds && actorIds.length > 0) {
      // Validate that all actor IDs exist
      const actors = await Actor.findAll({
        where: { id: { [Op.in]: actorIds } }
      });
      
      if (actors.length !== actorIds.length) {
        return sendValidationError(res, 'Invalid actor IDs', { actorIds: 'One or more actor IDs do not exist' });
      }

      // Associate actors with movie
      await movie.setActors(actors);
    }

    // Fetch the movie with genres and actors for response
    const movieWithDetails = await Movie.findByPk(movie.id, {
      include: [
        { model: Genre, as: 'genres', through: { attributes: [] } },
        { model: Producer, as: 'producer' },
        { 
          model: Actor, 
          as: 'actors', 
          through: { 
            attributes: [] 
          } 
        }
      ]
    });

    return sendSuccess(res, movieWithDetails, 'Movie created successfully', 201);
  } catch (error) {
    console.error('Error creating movie:', error);
    return sendError(res, 'Failed to create movie', 500);
  }
});

// PUT /api/movies/:id - Update movie
router.put('/:id', async (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    const { title, year, genres, description, producerId, posterUrl } = req.body;

    // Find movie by ID
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    // Validate genres array if provided
    if (genres !== undefined) {
      if (!Array.isArray(genres) || genres.length === 0) {
        return sendValidationError(res, 'Invalid genres', { genres: 'Genres must be a non-empty array' });
      }
    }

    // Validate year if provided
    if (year !== undefined && !isValidYear(parseInt(year))) {
      return sendValidationError(res, 'Invalid year', { year: 'Year must be between 1800 and current year + 10' });
    }


    // If producerId is provided, verify producer exists
    if (producerId !== undefined && producerId !== null) {
      const producer = await Producer.findByPk(producerId);
      if (!producer) {
        return sendNotFound(res, 'Producer');
      }
    }

    // Update only provided fields with sanitization
    const updateData = {};
    if (title !== undefined) updateData.title = sanitizeString(title);
    if (year !== undefined) updateData.year = parseInt(year);
    if (description !== undefined) updateData.description = description ? sanitizeString(description) : null;
    if (producerId !== undefined) updateData.producerId = producerId ? parseInt(producerId) : null;
    if (posterUrl !== undefined) updateData.posterUrl = posterUrl ? sanitizeString(posterUrl) : null;

    await movie.update(updateData);

    // Update genres if provided
    if (genres !== undefined) {
      const genreObjects = [];
      for (const genreName of genres) {
        const sanitizedGenreName = sanitizeString(genreName);
        let genre = await Genre.findOne({ where: { name: sanitizedGenreName } });
        if (!genre) {
          genre = await Genre.create({ name: sanitizedGenreName });
        }
        genreObjects.push(genre);
      }
      await movie.setGenres(genreObjects);
    }

    // Fetch the movie with genres for response
    const movieWithGenres = await Movie.findByPk(movie.id, {
      include: [
        { model: Genre, as: 'genres', through: { attributes: [] } },
        { model: Producer, as: 'producer' }
      ]
    });

    return sendSuccess(res, movieWithGenres, 'Movie updated successfully');
  } catch (error) {
    console.error('Error updating movie:', error);
    return sendError(res, 'Failed to update movie', 500);
  }
});

// DELETE /api/movies/:id - Delete movie
router.delete('/:id', async (req, res) => {
  try {
    const movieId = parseInt(req.params.id);

    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    await movie.destroy();

    return sendSuccess(res, null, 'Movie deleted successfully');
  } catch (error) {
    console.error('Error deleting movie:', error);
    return sendError(res, 'Failed to delete movie', 500);
  }
});

// POST /api/movies/:movieId/actors - Add actor to movie
router.post('/:movieId/actors', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const { actorId } = req.body;

    // Validate required fields
    const validation = validateRequired(req.body, ['actorId']);
    if (!validation.isValid) {
      return sendValidationError(res, 'Missing required fields', validation.errors);
    }

    // Check if movie and actor exist
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    const actor = await Actor.findByPk(actorId);
    if (!actor) {
      return sendNotFound(res, 'Actor');
    }

    // Check for existing relationship
    const existingRelation = await MovieActor.findOne({
      where: {
        movieId: movieId,
        actorId: actorId
      }
    });

    if (existingRelation) {
      return sendConflict(res, 'Actor already in movie');
    }

    // Add actor to movie
    await movie.addActor(actor);

    return sendSuccess(res, null, 'Actor added to movie successfully', 201);
  } catch (error) {
    console.error('Error adding actor to movie:', error);
    return sendError(res, 'Failed to add actor to movie', 500);
  }
});

// PUT /api/movies/:movieId/actors/:actorId - Check actor relationship in movie
router.put('/:movieId/actors/:actorId', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const actorId = parseInt(req.params.actorId);
    const movieActor = await MovieActor.findOne({
      where: {
        movieId: movieId,
        actorId: actorId
      }
    });

    if (!movieActor) {
      return sendNotFound(res, 'Actor not found in movie');
    }

    // Since we removed role information, this endpoint now just confirms the relationship exists
    return sendSuccess(res, null, 'Actor relationship confirmed');
  } catch (error) {
    console.error('Error updating actor role:', error);
    return sendError(res, 'Failed to update actor role', 500);
  }
});

// DELETE /api/movies/:movieId/actors/:actorId - Remove actor from movie
router.delete('/:movieId/actors/:actorId', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const actorId = parseInt(req.params.actorId);

    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    const actor = await Actor.findByPk(actorId);
    if (!actor) {
      return sendNotFound(res, 'Actor');
    }

    await movie.removeActor(actor);

    return sendSuccess(res, null, 'Actor removed from movie successfully');
  } catch (error) {
    console.error('Error removing actor from movie:', error);
    return sendError(res, 'Failed to remove actor from movie', 500);
  }
});

// PUT /api/movies/:movieId/producer - Set producer for movie (one-to-many)
router.put('/:movieId/producer', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);
    const { producerId } = req.body;

    // Find movie by ID
    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    // If producerId is provided, verify producer exists
    if (producerId !== undefined && producerId !== null) {
      const producer = await Producer.findByPk(producerId);
      if (!producer) {
        return sendNotFound(res, 'Producer');
      }
    }

    // Update movie's producer
    await movie.update({ producerId: producerId ? parseInt(producerId) : null });

    return sendSuccess(res, null, 'Movie producer updated successfully');
  } catch (error) {
    console.error('Error updating movie producer:', error);
    return sendError(res, 'Failed to update movie producer', 500);
  }
});

// DELETE /api/movies/:movieId/producer - Remove producer from movie
router.delete('/:movieId/producer', async (req, res) => {
  try {
    const movieId = parseInt(req.params.movieId);

    const movie = await Movie.findByPk(movieId);
    if (!movie) {
      return sendNotFound(res, 'Movie');
    }

    // Remove producer from movie
    await movie.update({ producerId: null });

    return sendSuccess(res, null, 'Producer removed from movie successfully');
  } catch (error) {
    console.error('Error removing producer from movie:', error);
    return sendError(res, 'Failed to remove producer from movie', 500);
  }
});

module.exports = router;
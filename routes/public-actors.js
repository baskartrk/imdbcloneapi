const express = require('express');
const router = express.Router();
const { Actor, Movie } = require('../models');
const { Op } = require('sequelize');

// GET /api/public/actors - Get all actors (public)
router.get('/', async (req, res) => {
  try {
    const { search, limit } = req.query;
    
    // Build where clause
    const whereClause = {};
    
    // Search functionality
    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.like]: `%${search}%` } },
        { lastName: { [Op.like]: `%${search}%` } },
        { nationality: { [Op.like]: `%${search}%` } }
      ];
    }

    const options = {
      where: whereClause,
      order: [['firstName', 'ASC'], ['lastName', 'ASC']],
      include: [{
        model: Movie,
        as: 'movies',
        through: {
          attributes: []
        }
      }]
    };

    if (limit) {
      options.limit = parseInt(limit);
    }

    const actors = await Actor.findAll(options);

    res.json({
      success: true,
      count: actors.length,
      data: actors
    });
  } catch (error) {
    console.error('Error fetching actors:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch actors'
    });
  }
});

// GET /api/public/actors/:id - Get actor by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const actorId = parseInt(req.params.id);
    
    const actor = await Actor.findByPk(actorId, {
      include: [{
        model: Movie,
        as: 'movies',
        through: {
          attributes: []
        }
      }]
    });

    if (!actor) {
      return res.status(404).json({
        success: false,
        error: 'Actor not found'
      });
    }

    res.json({
      success: true,
      data: actor
    });
  } catch (error) {
    console.error('Error fetching actor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch actor'
    });
  }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { Producer, Movie } = require('../models');
const { Op } = require('sequelize');

// GET /api/public/producers - Get all producers (public)
router.get('/', async (req, res) => {
  try {
    const { search, limit } = req.query;
    
    // Build where clause
    const whereClause = {};
    
    // Search functionality
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } }
      ];
    }

    const options = {
      where: whereClause,
      order: [['name', 'ASC']],
      include: [{
        model: Movie,
        as: 'movies'
      }]
    };

    if (limit) {
      options.limit = parseInt(limit);
    }

    const producers = await Producer.findAll(options);

    res.json({
      success: true,
      count: producers.length,
      data: producers
    });
  } catch (error) {
    console.error('Error fetching producers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch producers'
    });
  }
});

// GET /api/public/producers/:id - Get producer by ID (public)
router.get('/:id', async (req, res) => {
  try {
    const producerId = parseInt(req.params.id);
    
    const producer = await Producer.findByPk(producerId, {
      include: [{
        model: Movie,
        as: 'movies'
      }]
    });

    if (!producer) {
      return res.status(404).json({
        success: false,
        error: 'Producer not found'
      });
    }

    res.json({
      success: true,
      data: producer
    });
  } catch (error) {
    console.error('Error fetching producer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch producer'
    });
  }
});

module.exports = router;
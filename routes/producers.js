const express = require('express');
const router = express.Router();
const { Producer, Movie, MovieProducer } = require('../models');
const { Op } = require('sequelize');

// Note: GET routes are handled by public routes (/api/public/producers)
// This file only contains POST/PUT/DELETE operations that require authentication

// POST /api/producers - Create new producer
router.post('/', async (req, res) => {
  try {
    const { name, bio } = req.body;

    // Basic validation
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Name is required'
      });
    }

    // Check if producer already exists
    const existingProducer = await Producer.findOne({
      where: {
        name: name
      }
    });

    if (existingProducer) {
      return res.status(409).json({
        success: false,
        error: 'Producer already exists'
      });
    }

    // Create new producer using Sequelize
    const producer = await Producer.create({
      name,
      bio: bio || null
    });

    res.status(201).json({
      success: true,
      message: 'Producer created successfully',
      data: producer
    });
  } catch (error) {
    console.error('Error creating producer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create producer'
    });
  }
});

// PUT /api/producers/:id - Update producer
router.put('/:id', async (req, res) => {
  try {
    const producerId = parseInt(req.params.id);
    const { name, bio } = req.body;

    // Find producer by ID
    const producer = await Producer.findByPk(producerId);
    if (!producer) {
      return res.status(404).json({
        success: false,
        error: 'Producer not found'
      });
    }

    // Update only provided fields
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;

    await producer.update(updateData);

    res.json({
      success: true,
      message: 'Producer updated successfully',
      data: producer
    });
  } catch (error) {
    console.error('Error updating producer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update producer'
    });
  }
});

// DELETE /api/producers/:id - Delete producer
router.delete('/:id', async (req, res) => {
  try {
    const producerId = parseInt(req.params.id);

    const producer = await Producer.findByPk(producerId);
    if (!producer) {
      return res.status(404).json({
        success: false,
        error: 'Producer not found'
      });
    }

    await producer.destroy();

    res.json({
      success: true,
      message: 'Producer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting producer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete producer'
    });
  }
});

module.exports = router;
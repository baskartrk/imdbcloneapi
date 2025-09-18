const express = require('express');
const router = express.Router();
const { Actor, Movie, MovieActor } = require('../models');
const { Op } = require('sequelize');

router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, dateOfBirth, nationality, bio } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: 'First name and last name are required'
      });
    }

    const existingActor = await Actor.findOne({
      where: {
        firstName: firstName,
        lastName: lastName
      }
    });

    if (existingActor) {
      return res.status(409).json({
        success: false,
        error: 'Actor already exists'
      });
    }

    const actor = await Actor.create({
      firstName,
      lastName,
      dateOfBirth: dateOfBirth || null,
      nationality: nationality || null,
      bio: bio || null
    });

    res.status(201).json({
      success: true,
      message: 'Actor created successfully',
      data: actor
    });
  } catch (error) {
    console.error('Error creating actor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create actor'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const actorId = parseInt(req.params.id);

    const actor = await Actor.findByPk(actorId);
    if (!actor) {
      return res.status(404).json({
        success: false,
        error: 'Actor not found'
      });
    }

    await actor.destroy();

    res.json({
      success: true,
      message: 'Actor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting actor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete actor'
    });
  }
});

module.exports = router;
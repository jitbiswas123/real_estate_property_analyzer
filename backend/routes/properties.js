const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Property = require('../models/Property');

// Validation middleware
const validateProperty = [
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('size').isFloat({ min: 1 }).withMessage('Size must be a positive number'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number')
];

// POST /api/properties - Save a new property
router.post('/', validateProperty, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { location, size, price } = req.body;
    
    const property = new Property({
      location,
      size,
      price
    });

    const savedProperty = await property.save();
    res.status(201).json({
      message: 'Property saved successfully',
      property: savedProperty
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/properties - Get all properties
router.get('/', async (req, res, next) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 });
    
    // Calculate market average price
    let marketAverage = 0;
    if (properties.length > 0) {
      const totalPrice = properties.reduce((sum, prop) => sum + prop.price, 0);
      marketAverage = totalPrice / properties.length;
    }

    res.json({
      properties,
      marketAverage: Math.round(marketAverage * 100) / 100
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

